import {MathUtils} from 'three';
import {Armature, Sculpt, blend} from './actor-mesh.js';

const shell = '#44595b', shale = '#34464a', deep = '#283b42', pale = '#e1c396';
const brass = '#ac6c32', amber = '#d99837', honey = '#f9c95a';
const feet = [
  {id:'Fore', z:-.38, kneeZ:-.52, toeZ:-.64, span:.50},
  {id:'Mid', z:.035, kneeZ:.04, toeZ:-.033, span:.59},
  {id:'Hind', z:.38, kneeZ:.55, toeZ:.54, span:.505}
];

function buildRig() {
  const rig = new Armature();
  rig.joint('Haunch',null,[0,.61,.17]);
  rig.joint('Thorax','Haunch',[0,.67,-.15]);
  rig.joint('Skull','Thorax',[0,.69,-.52]);
  rig.joint('Jaw','Skull',[0,.57,-.69]);
  rig.joint('Tail','Haunch',[0,.65,.5]);
  rig.joint('TailTip','Tail',[0,.58,.91]);
  for (const s of [-1,1]) for (const leg of feet) {
    const id = leg.id+(s>0 ? '.R' : '.L');
    rig.joint(id,leg.id === 'Fore' ? 'Thorax' : 'Haunch',[s*.28,.58,leg.z]);
    rig.joint('Hinge'+id,id,[s*leg.span,.38,leg.kneeZ]);
    rig.joint('Toe'+id,'Hinge'+id,[s*(leg.span+.022),.095,leg.toeZ]);
  }
  return rig;
}

function legShell(mesh, leg, s) {
  const {z,kneeZ,toeZ,span} = leg;
  const id = leg.id+(s>0 ? '.R' : '.L');
  const hinge = 'Hinge'+id, toe = 'Toe'+id;
  const skin = p => blend(hinge,id,MathUtils.smoothstep(p.y,.315,.445));
  mesh.sweep([[s*.246,.608,z,.106,.103],[s*.349,.543,(z+kneeZ)*.5,.104,.113],
    [s*(span-.039),.439,kneeZ,.094,.094],[s*(span-.016),.408,kneeZ,.088,.09],
    [s*span,.379,kneeZ,.085,.088],[s*(span+.003),.35,kneeZ-.004,.08,.085],
    [s*(span+.005),.315,kneeZ-.013,.079,.081],[s*(span+.011),.241,(kneeZ+toeZ)*.5,.068,.072],
    [s*(span+.022),.093,toeZ,.054,.057]],deep,skin,{sides:9,across:[0,0,1]});
  mesh.sweep([[s*(span-.037),.441,kneeZ,.089,.09],
    [s*(span-.015),.422,kneeZ,.103,.104],[s*(span-.001),.406,kneeZ,.099,.102]],brass,skin,{sides:9,across:[0,0,1]});
  mesh.plate([[s*(span+.071),.4,kneeZ-.035],[s*(span+.083),.357,kneeZ-.054],
    [s*(span+.06),.219,(kneeZ+toeZ)*.5],[s*(span+.02),.173,(kneeZ+toeZ)*.5-.039],
    [s*(span+.026),.301,kneeZ-.086]],[s*.7,.1,-.5],.017,shell,hinge);
  mesh.oval([s*(span+.024),.075,toeZ-.02],[.077,.058,.105],shale,toe);
  for (const t of [-1,1]) {
    const x = s*(span+.024)+t*.029;
    mesh.sweep([[x,.067,toeZ-.064,.024,.024],[x+t*.007,.047,toeZ-.111,.02,.021],
      [x+t*.011,.024,toeZ-.157,.006,.008]],pale,toe,{sides:6});
  }
}

function carapace(mesh, skin) {
  // Three overlapping saddle plates wrap over the six shoulder sockets.
  const saddles = [
    {z:-.33,w:.371,top:1.035,edge:.748,depth:.17},
    {z:.017,w:.416,top:1.068,edge:.76,depth:.199},
    {z:.363,w:.357,top:1.0,edge:.728,depth:.19}
  ];
  for (const [i,{z,w,top,edge,depth:d}] of saddles.entries()) {
    for (const s of [-1,1]) {
      const front = z-d, rear = z+d;
      mesh.plate([[0,top,front],[s*w*.52,top-.034,front+.027],[s*w*.93,edge+.084,front+.04],
        [s*w,edge,front+.132],[s*w*.9,edge-.025,rear],
        [s*w*.48,top-.065,rear+.045],[0,top-.018,rear+.061]],[s*.65,.82,.14],.031,
      i === 1 ? '#66706a' : shell,skin);
      mesh.plate([[s*w*.03,top+.002,rear+.036],[s*w*.5,top-.042,rear+.014],
        [s*w*.88,edge+.005,rear-.032],[s*w*.92,edge-.018,rear+.018],
        [s*w*.49,top-.061,rear+.063],[0,top-.013,rear+.08]],[s*.56,.8,.35],.008,brass,skin);
      mesh.plate([[s*w*.21,top+.017,z-.056],[s*w*.46,top-.006,z-.085],[s*w*.71,top-.078,z-.025],
        [s*w*.77,top-.101,z+.059],[s*w*.48,top-.027,z+.099]],
      [s*.42,.94,.06],.027,i === 1 ? honey : amber,skin);
      mesh.plate([[s*w*.82,edge+.108,front+.079],[s*w*.972,edge+.038,front+.092],
        [s*w*1.12,edge-.055,z+.177],[s*w*.88,edge-.019,z+.111]],
      [s,.23,.14],.018,shale,skin);
    }
  }
  // Amber sails have a broad root, an angled crest and a narrow trailing edge.
  for (const [z,h,width] of [[-.29,.242,.089],[.018,.334,.114],[.315,.21,.076]]) {
    const y = z>.25 ? .985 : 1.041;
    for (const s of [-1,1]) {
      const x = s*width*.69;
      const normal = [s*.65,.22,-.44];
      mesh.plate([[x*.48,y-.006,z-.079],[x*1.55,y-.01,z-.035],
        [s*(width+.028),y+h*.51,z+.014],[s*(width+.061),y+h,z+.134],
        [s*(width+.017),y+h*.84,z+.148],[x*.6,y+.043,z+.094]],
      normal,.02,amber,skin);
      mesh.plate([[x*1.5,y+.028,z-.044],[s*(width+.029),y+h*.57,z+.02],
        [s*(width+.06),y+h,z+.134],[s*(width+.035),y+h*.75,z+.087]],
      normal,.011,honey,skin);
    }
  }
}

function head(mesh) {
  const head = 'Skull', jaw = 'Jaw';
  mesh.sweep([[0,.676,-.463,.197,.189],[0,.695,-.574,.27,.197],
    [0,.672,-.694,.279,.171],[0,.636,-.788,.223,.15],
    [0,.597,-.864,.141,.102],[0,.602,-.892,.092,.067]],shale,head,{sides:12});
  mesh.sweep([[0,.556,-.62,.19,.102],[0,.515,-.741,.204,.079],
    [0,.51,-.839,.146,.058],[0,.529,-.905,.084,.039]],'#6b6854',jaw,{sides:10});
  mesh.plate([[0,.851,-.577],[.179,.799,-.641],[.153,.736,-.795],
    [0,.664,-.886],[-.153,.736,-.795],[-.179,.799,-.641]],
  [0,.7,-.7],.027,shell,head);
  mesh.plate([[0,.851,-.621],[.057,.802,-.694],[0,.719,-.829],[-.057,.802,-.694]],
    [0,.8,-.7],.018,amber,head);
  for (const s of [-1,1]) {
    mesh.oval([s*.214,.692,-.772],[.053,.046,.045],'#322f28',head,8);
    mesh.oval([s*.238,.698,-.796],[.04,.031,.037],honey,head,8);
    mesh.sweep([[s*.249,.717,-.821,.007],[s*.253,.684,-.823,.005]],deep,head,{sides:5});
    mesh.plate([[s*.105,.784,-.762],[s*.205,.803,-.707],[s*.278,.771,-.65],
      [s*.297,.73,-.684],[s*.258,.722,-.786],[s*.185,.724,-.815]],
    [s*.5,.6,-.55],.021,'#6a786d',head);
    mesh.sweep([[s*.151,.547,-.823,.041,.038],[s*.219,.534,-.885,.036,.037],
      [s*.235,.557,-.953,.03,.032],[s*.204,.591,-1.011,.022,.021],
      [s*.163,.625,-1.029,.005,.006]],pale,jaw,{sides:7});
    mesh.sweep([[s*.225,.699,-.596,.069],[s*.305,.737,-.549,.069],
      [s*.357,.798,-.47,.044],[s*.39,.843,-.353,.008]],brass,head,{sides:8});
  }
}

export function sculptBeast() {
  const rig = buildRig();
  const mesh = new Sculpt(rig);
  const trunk = p => blend('Thorax','Haunch',MathUtils.smoothstep(p.z,-.25,.27));
  mesh.sweep([[0,.651,.611,.147,.15],[0,.665,.468,.291,.225],
    [0,.686,.267,.361,.261],[0,.714,.035,.375,.277],[0,.727,-.176,.355,.263],
    [0,.705,-.365,.308,.225],[0,.67,-.548,.216,.173]],'#58665c',trunk,{sides:14});
  for (const s of [-1,1]) for (const leg of feet) legShell(mesh,leg,s);
  carapace(mesh,trunk);
  head(mesh);
  const tailSkin = p => blend('Tail','TailTip',MathUtils.smoothstep(p.z,.82,.997));
  mesh.sweep([[0,.647,.469,.155,.136],[0,.651,.632,.144,.113],
    [0,.615,.785,.105,.093],[0,.59,.866,.086,.076],[0,.576,.915,.078,.07],
    [0,.569,.962,.076,.063],[0,.555,1.072,.06,.052],[0,.58,1.211,.026,.032]],
  shale,tailSkin,{sides:10});
  for (const s of [-1,1]) {
    mesh.plate([[0,.593,1.041],[s*.079,.636,1.061],[s*.141,.666,1.184],
      [s*.061,.632,1.166],[0,.61,1.246]],[s*.3,1,0],.018,amber,'TailTip');
  }
  return {rig,mesh:mesh.bind('Amberback carapace, long mandibles and six legs')};
}

export const beastLegs = feet;
