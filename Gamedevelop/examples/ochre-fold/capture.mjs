import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import {cpus,platform,arch} from 'node:os';
import path from 'node:path';
const [out,mode='final']=process.argv.slice(2);
if(!out)throw Error('Usage: npm run capture -- NEW_OUTPUT_DIR [blockout|final|expanded]');
await mkdir(out); // reserve each run
const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),
  args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:1100,height:640},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8146/?review&'+mode);
  await page.waitForSelector('[data-ready=true]',{timeout:60000});
  const report={mode,browser:browser.version(),host:[platform(),arch(),cpus()[0].model],errors};
  report.walk=await page.evaluate(()=>review.walkTest());
  const names=await page.evaluate(()=>review.names);
  report.views={};
  for(const name of (mode==='expanded'?['hollowOut']:names)){
    report.views[name]=await page.evaluate(n=>{
      review.view(n);
      const {renderer,camera}=review,gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');
      return {position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov:camera.fov,viewport:[gl.drawingBufferWidth,gl.drawingBufferHeight],
        calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,gpu:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):null};
    },name);
    await page.screenshot({path:path.join(out,name+'.png')});
  }
  await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  if(errors.length||report.walk.some(trip=>trip.failed.length||trip.minimumSide===0))throw Error(JSON.stringify({errors,walk:report.walk}));
}finally{await browser.close();}
