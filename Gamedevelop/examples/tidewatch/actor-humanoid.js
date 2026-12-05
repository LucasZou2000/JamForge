import {MathUtils} from 'three';
import {sculptCourier} from './actor-courier.js';
import {Armature, Sculpt, blend} from './actor-mesh.js';

const {smoothstep} = MathUtils;
const ink = '#172b39', boot = '#563d38', edge = '#efc870', brass = '#b67a38';
const tide = '#2aa7a4', pale = '#b9e5cc';
const front = [0,0,-1], back = [0,0,1];

function armature(warden) {
  const rig = new Armature();
  rig.joint('Pelvis', null, [0,.89,0]);
  rig.joint('Spine', 'Pelvis', [0,1.05,0]);
  rig.joint('Chest', 'Spine', [0,1.3,0]);
  rig.joint('Head', 'Chest', [0,1.52,-.012]);
  rig.joint('Cape', 'Chest', [0,1.43,.085]);
  if (!warden) rig.joint('Braid', 'Head', [0,1.73,.12]);
  for (const [s, side] of [[1,'R'],[-1,'L']]) {
    const armX = warden ? .285 : .26;
    rig.joint('Arm.'+side, 'Chest', [s*armX,1.415,0]);
    rig.joint('Elbow.'+side, 'Arm.'+side, [s*(armX+.091),1.145,0]);
    rig.joint('Hand.'+side, 'Elbow.'+side, [s*(armX+.141),.94,-.03]);
    rig.joint('HandSocket.'+side, 'Hand.'+side, [s*(armX+.153),.875,-.053]);
    rig.joint('Thigh.'+side, 'Pelvis', [s*.13,.875,0]);
    rig.joint('Knee.'+side, 'Thigh.'+side, [s*.147,.455,-.016]);
    rig.joint('Foot.'+side, 'Knee.'+side, [s*.147,.135,.006]);
  }
  return rig;
}

function torsoSkin(p) {
  if (p.y < 1.18) return blend('Pelvis','Spine',smoothstep(p.y,.96,1.18));
  return blend('Spine','Chest',smoothstep(p.y,1.19,1.39));
}

function wardenLimbs(mesh, s, side) {
  const ax = .285;
  const arm = 'Arm.'+side, elbow = 'Elbow.'+side, hand = 'Hand.'+side;
  const thigh = 'Thigh.'+side, knee = 'Knee.'+side, foot = 'Foot.'+side;
  const trouser = '#39495b';
  const skin = p => blend(elbow,arm,smoothstep(p.y,1.069,1.222));
  const legSkin = p => blend(knee,thigh,smoothstep(p.y,.38,.53));
  const sleeve = '#24495b';
  const leather = '#62483a';
  mesh.lathe([
    [.22,.061,.066,s*.147,.012],[.315,.083,.081,s*.148,.021],
    [.398,.082,.079,s*.148,0],[.432,.08,.084,s*.148,-.009],
    [.458,.084,.089,s*.147,-.017],[.485,.087,.089,s*.146,-.015],
    [.524,.096,.096,s*.145,-.004],[.63,.108,.102,s*.139,.008],
    [.78,.122,.121,s*.128,.004],[.895,.111,.109,s*.124,0]
  ],trouser,legSkin);
  mesh.lathe([
    [.011,.09,.144,s*.147,-.052],[.028,.105,.177,s*.147,-.069],
    [.065,.104,.173,s*.147,-.069],[.106,.093,.127,s*.147,-.038],
    [.149,.079,.09,s*.147,.001],[.218,.072,.078,s*.147,.014],
    [.32,.089,.088,s*.147,.012],[.365,.088,.083,s*.147,.004]
  ],leather,p => blend(foot,knee,smoothstep(p.y,.095,.205)));
  mesh.lathe([[0,.093,.149,s*.147,-.058],[.016,.106,.18,s*.147,-.069],
    [.041,.106,.177,s*.147,-.069]],ink,foot);
  mesh.lathe([[.317,.087,.088,s*.147,.012],[.338,.098,.096,s*.147,.009],
    [.369,.093,.09,s*.147,.005]],brass,knee);
  mesh.plate([[s*.147,.35,-.09],[s*.203,.298,-.069],[s*.186,.16,-.076],
    [s*.146,.122,-.092],[s*.114,.178,-.079],[s*.1,.282,-.07]],front,.021,
  '#66838a',knee);
  mesh.lathe([[.459,.086,.092,s*.147,-.015],[.479,.093,.098,s*.147,-.014],
    [.502,.093,.096,s*.146,-.01]],'#626e70',legSkin,{sides:12});
  mesh.sweep([[s*.111,.247,-.076,.012],[s*.145,.233,-.087,.011],
    [s*.19,.217,-.066,.01]],edge,knee,{sides:5});

  mesh.lathe([
    [.936,.058,.064,s*(ax+.141),-.029],[1.012,.078,.08,s*(ax+.129),-.016],
    [1.075,.077,.082,s*(ax+.107),-.002],[1.114,.074,.08,s*(ax+.096),.003],
    [1.146,.077,.084,s*(ax+.091),.002],[1.18,.081,.087,s*(ax+.084),.005],
    [1.223,.091,.09,s*(ax+.075),.005],[1.295,.099,.098,s*(ax+.057),.008],
    [1.377,.115,.115,s*(ax+.022),0],[1.425,.111,.107,s*ax,.001],
    [1.467,.075,.072,s*(ax-.007),0]
  ],sleeve,skin);
  mesh.lathe([[.934,.065,.067,s*(ax+.141),-.029],[.968,.074,.075,s*(ax+.136),-.024],
    [1.056,.085,.086,s*(ax+.113),-.004],[1.087,.084,.085,s*(ax+.103),0]],
  leather,elbow);
  mesh.lathe([[1.055,.085,.086,s*(ax+.114),-.004],[1.074,.089,.091,s*(ax+.109),-.002],
    [1.092,.084,.085,s*(ax+.102),0]],edge,elbow);
  mesh.oval([s*(ax+.147),.891,-.045],[.065,.09,.066],'#465667',hand);
  mesh.oval([s*(ax+.11),.886,-.086],[.03,.051,.035],leather,hand,8);

  const pauldron = '#61818b';
  const radius = .153;
  mesh.lathe([[1.347,radius,.117,s*(ax+.007),.004],[1.377,radius+.009,.137,s*(ax+.008),.002],
    [1.422,radius,.14,s*ax,0],[1.468,radius*.84,.115,s*(ax-.009),0],
    [1.492,radius*.5,.071,s*(ax-.025),0]],pauldron,arm,{sides:10});
  mesh.lathe([[1.353,radius+.003,.123,s*(ax+.008),.003],[1.37,radius+.013,.14,s*(ax+.008),.002],
    [1.382,radius+.007,.139,s*(ax+.007),.002]],edge,arm,{sides:10});
  // Overlapping lamellae extend from the shoulder and leave the elbow free.
  for (const [dy,dz,scale] of [[.011,-.026,1],[.046,.051,.82]]) {
    const h=1.32+dy, x=ax+.025;
    mesh.plate([[s*(x-.036),h+.144,dz-.051],[s*(x+.048),h+.165,dz-.057],
      [s*(x+.106*scale),h+.11,dz-.024],[s*(x+.149*scale),h+.014,dz+.045],
      [s*(x+.096*scale),h-.029,dz+.075],[s*(x+.041),h+.028,dz+.055]],
    [s,.2,.12],.022,'#72918e',arm);
    mesh.sweep([[s*(x+.099*scale),h+.115,dz-.023,.008],[s*(x+.149*scale),h+.015,dz+.047,.009],
      [s*(x+.095*scale),h-.028,dz+.078,.006]],edge,arm,{sides:6,across:[0,0,1]});
  }
  mesh.plate([[s*(ax-.055),1.465,-.075],[s*(ax+.046),1.46,-.09],
    [s*(ax+.1),1.409,-.099],[s*(ax+.039),1.372,-.131],[s*(ax-.044),1.412,-.111]],
  [s*.3,.25,-1],.018,'#8eaca6',arm);
}

function wardenCape(mesh) {
  const fabric = '#2c536b';
  const cloth = p => blend('Cape','Chest',smoothstep(p.y,1.19,1.43));
  // The two leaves overlap at the shoulders and part below the belt.
  for (const s of [-1,1]) {
    const tip = .536;
    const leaf = [
      [s*.019,1.446,.115],[s*.199,1.444,.098],[s*.237,1.343,.123],
      [s*.189,1.032,.199],[s*.224,tip+.06,.248],[s*.119,tip,.26],
      [s*.038,.899,.226],[s*.016,1.129,.171]
    ];
    mesh.plate(leaf,back,.025,fabric,cloth);
    mesh.sweep([[s*.193,1.015,.205,.005,.009],[s*.219,tip+.067,.253,.005,.009],
      [s*.121,tip+.014,.266,.005,.009],[s*.074,tip+.089,.251,.004,.007]],
    brass,cloth,{sides:6,across:[0,0,1]});
  }
  mesh.plate([[-.134,1.46,.102],[.134,1.46,.102],[.217,1.375,.129],[.171,1.259,.166],
    [.077,1.104,.195],[0,1.065,.205],[-.077,1.104,.195],[-.171,1.259,.166],
    [-.217,1.375,.129]],back,.023,'#315f73',cloth);
  const y = 1.267;
  const z = .203;
  // A compass rose with two rising wave wings reads from the follow camera.
  for (const s of [-1,1]) {
    mesh.plate([[s*.016,y+.011,z+.009],[s*.076,y+.076,z-.023],
      [s*.17,y+.09,z-.052],[s*.13,y+.036,z-.019],[s*.067,y+.005,z],
      [s*.036,y-.038,z+.01]],back,.006,edge,cloth);
  }
  mesh.plate([[0,y+.078,z-.013],[.046,y+.005,z+.014],[0,y-.08,z+.017],
    [-.046,y+.005,z+.014]],back,.013,edge,cloth);
  mesh.plate([[0,y+.046,z+.007],[.022,y+.004,z+.032],[0,y-.044,z+.034],
    [-.022,y+.004,z+.032]],back,.006,tide,cloth);
}

function wardenJacket(mesh) {
  const widen = 1.08;
  const cloth = '#294359';
  mesh.lathe([
    [.735,.213*widen,.129],[.769,.238*widen,.142],[.916,.218*widen,.137],
    [1.027,.175*widen,.125],[1.105,.173*widen,.126],[1.214,.199*widen,.145],
    [1.323,.235*widen,.149],[1.408,.265*widen,.132],[1.453,.211*widen,.114],
    [1.49,.128,.095]
  ],cloth,torsoSkin,{sides:16,shape(p,theta,row) {
    if (row < 2) p.y += .025*Math.cos(2*theta)+.018*Math.sin(theta);
  }});
  mesh.lathe([[.969,.192*widen,.143],[.982,.201*widen,.15],
    [1.053,.188*widen,.139],[1.062,.181*widen,.135]],boot,torsoSkin);
  mesh.plate([[-.074,1.049,-.136],[.06,1.048,-.136],[.064,.988,-.153],
    [0,.963,-.157],[-.073,.986,-.148]],front,.016,edge,torsoSkin);
  mesh.plate([[-.038,1.037,-.158],[.027,1.035,-.158],[.032,1.005,-.169],
    [-.005,.985,-.172],[-.042,1.01,-.164]],front,.006,'#28636a',torsoSkin);
  const panel = '#546f79';
  mesh.plate([[-.205,1.371,-.08],[-.133,1.444,-.074],[0,1.43,-.116],
    [.133,1.444,-.074],[.205,1.371,-.08],[.168,1.235,-.125],
    [0,1.114,-.149],[-.168,1.235,-.125]],front,.035,panel,torsoSkin);
  for (const s of [-1,1]) {
    mesh.plate([[s*.023,1.355,-.15],[s*.105,1.399,-.119],[s*.174,1.399,-.083],
      [s*.12,1.344,-.134],[s*.047,1.309,-.159]],front,.008,edge,'Chest');
    mesh.plate([[s*.024,.968,-.148],[s*.178,.961,-.105],[s*.211,.764,-.088],
      [s*.129,.682,-.119],[s*.039,.75,-.155]],front,.01,panel,'Pelvis');
    mesh.plate([[s*.035,.779,-.161],[s*.124,.713,-.13],[s*.202,.785,-.096],
      [s*.206,.763,-.095],[s*.13,.681,-.127],[s*.04,.744,-.159]],front,.005,
    brass,'Pelvis');
  }
  for (const [s,side] of [[1,'R'],[-1,'L']]) {
    const flap = p => blend('Thigh.'+side,'Pelvis',smoothstep(p.y,.62,.96));
    mesh.plate([[s*.032,.94,-.144],[s*.184,.943,-.106],[s*.22,.793,-.098],
      [s*.209,.531,-.115],[s*.148,.46,-.146],[s*.055,.543,-.167]],
    front,.018,'#32546a',flap);
    mesh.sweep([[s*.207,.571,-.123,.006,.011],[s*.205,.531,-.123,.007,.011],
      [s*.148,.471,-.152,.007,.011],[s*.059,.549,-.174,.006,.011]],
    edge,flap,{sides:6,across:[0,0,1]});
    mesh.plate([[s*.134,.684,-.159],[s*.163,.631,-.157],[s*.132,.568,-.173],
      [s*.109,.625,-.174]],front,.006,brass,flap);
  }
  wardenCape(mesh);
  mesh.lathe([[1.424,.196,.127],[1.447,.21,.137],[1.484,.151,.12],
    [1.518,.129,.106]],'#263c4a','Chest');
}

function wardenFace(mesh) {
  const skin = '#a66f51';
  const shadow = '#794e42';
  const hair = '#d6d4bb';
  const strand = '#a6b2ab';
  mesh.lathe([[1.461,.076,.068],[1.491,.08,.071],[1.565,.082,.072,0,-.012],
    [1.602,.088,.076,0,-.017]],skin,p => blend('Chest','Head',smoothstep(p.y,1.485,1.559)));
  mesh.lathe([[1.537,.061,.061,0,-.038],[1.565,.11,.099,0,-.038],
    [1.606,.139,.119,0,-.034],[1.66,.155,.135,0,-.026],[1.716,.157,.137,0,-.02],
    [1.771,.147,.134,0,-.006],[1.806,.117,.113,0,-.002],[1.821,.064,.071]],skin,'Head',{sides:16});
  for (const s of [-1,1]) {
    mesh.oval([s*.146,1.657,-.007],[.039,.06,.032],skin,'Head',8);
    mesh.oval([s*.163,1.659,-.031],[.02,.036,.011],shadow,'Head',8);
    const eyeY = 1.686;
    mesh.plate([[s*.028,eyeY,-.159],[s*.053,eyeY+.014,-.158],
      [s*.096,eyeY+.01,-.139],[s*.105,eyeY+.002,-.133],
      [s*.078,eyeY-.01,-.15],[s*.046,eyeY-.008,-.161]],front,.003,'#eee6cc','Head');
    mesh.oval([s*.066,eyeY+.001,-.158],[.013,.013,.007],'#514735','Head',8);
    mesh.oval([s*.066,eyeY+.002,-.164],[.0065,.009,.003],ink,'Head',6);
    mesh.sweep([[s*.027,eyeY+.025,-.163,.009],[s*.061,eyeY+.034,-.162,.012],
      [s*.104,eyeY+.029,-.135,.006]],strand,'Head',{sides:6});
  }
  mesh.plate([[-.018,1.688,-.16],[.015,1.688,-.16],[.03,1.637,-.167],
    [.009,1.625,-.175],[-.026,1.634,-.164]],front,.022,skin,'Head');
  mesh.sweep([[-.041,1.603,-.139,.004],[0,1.6,-.155,.006],[.04,1.604,-.14,.004]],
    '#884e45','Head',{sides:6});
  mesh.lathe([[1.477,.025,.034,0,-.081],[1.51,.083,.085,0,-.056],
    [1.55,.123,.111,0,-.041],[1.585,.144,.122,0,-.034],[1.607,.133,.119,0,-.037]],
  hair,'Head',{sides:12,shape(p,a,row) {if(row<3)p.y+=.012*Math.cos(3*a);}});
  for (const s of [-1,1]) {
    mesh.sweep([[s*.005,1.627,-.163,.019,.015],[s*.038,1.618,-.164,.022,.016],
      [s*.072,1.61,-.149,.022,.014],[s*.106,1.616,-.131,.007,.008]],hair,'Head');
    mesh.sweep([[s*.062,1.563,-.147,.02,.013],[s*.048,1.526,-.137,.017,.011],
      [s*.024,1.491,-.124,.006,.005]],strand,'Head');
  }
  mesh.lathe([[1.72,.154,.143,0,-.001],[1.75,.172,.151],[1.813,.157,.144,0,.012],
    [1.862,.103,.101,0,.022],[1.878,.035,.045,0,.025]],'#3d6571','Head');
  mesh.lathe([[1.711,.153,.143,0,-.01],[1.725,.179,.162,0,-.012],
    [1.744,.169,.153,0,-.004]],edge,'Head',{sides:14});
  for (const s of [-1,1]) {
    mesh.plate([[s*.086,1.752,-.144],[s*.132,1.798,-.107],[s*.164,1.811,-.04],
      [s*.158,1.759,-.067],[s*.13,1.73,-.107]],front,.011,'#e5bd69','Head');
    mesh.plate([[s*.113,1.771,.061],[s*.177,1.879,.109],[s*.182,1.913,.162],
      [s*.122,1.884,.137],[s*.084,1.808,.092]],[s,.3,0],.013,pale,'Head');
  }
  mesh.plate([[0,1.833,-.1],[.043,1.76,-.145],[0,1.706,-.173],
    [-.043,1.76,-.145]], front,.018,edge,'Head');
}

function handGear(mesh, warden) {
  const bone = 'HandSocket.R';
  if (warden) {
    mesh.sweep([[.46,.035,-.095,.024],[.448,.106,-.092,.032],[.435,.85,-.058,.023],
      [.451,1.653,-.035,.025],[.453,1.737,-.032,.034]],'#78543d',bone);
    for (const y of [.093,.791,.952,1.664]) {
      mesh.sweep([[.446,y,-.065,.032],[.446,y+.031,-.065,.034]],edge,bone);
    }
    for (const s of [-1,1]) {
      mesh.sweep([[.453,1.684,-.032,.025],[.453+s*.079,1.757,-.032,.02],
        [.453+s*.089,1.821,-.032,.019],[.453+s*.028,1.897,-.032,.012],
        [.453,1.92,-.032,.01]],edge,bone);
    }
    mesh.plate([[.453,1.885,-.052],[.494,1.795,-.052],[.453,1.733,-.052],
      [.412,1.795,-.052]],front,.026,'#58c1bb',bone);
  } else {
    // The forward rake keeps the short tideglass sabre clear of the elbow.
    mesh.sweep([[.392,.797,.015,.025],[.407,.877,-.055,.026],
      [.436,.963,-.128,.028]],'#684637',bone);
    mesh.oval([.39,.789,.017],[.035,.035,.036],brass,bone,8);
    mesh.sweep([[.374,.963,-.111,.017],[.428,.959,-.129,.026],
      [.509,.948,-.124,.022],[.521,.917,-.103,.015],[.492,.852,-.049,.013],
      [.405,.808,.006,.009]],edge,bone,{across:[0,0,1]});
    const blade = [[.417,.973,-.132],[.466,.972,-.147],[.537,1.159,-.266],
      [.586,1.354,-.362],[.589,1.45,-.402],[.538,1.342,-.345],
      [.459,1.14,-.238]];
    mesh.plate(blade,[.15,.6,1],.012,'#9cdbce',bone);
    mesh.plate([[.444,.99,-.135],[.462,.994,-.143],[.53,1.173,-.258],
      [.567,1.318,-.327],[.522,1.177,-.245]],[.15,.6,1],.006,'#26767d',bone);
  }
}

export function sculptHumanoid(warden) {
  const rig = armature(warden);
  const sculpt = new Sculpt(rig);
  let patch;
  if (warden) {
    wardenJacket(sculpt);
    for (const [s,side] of [[1,'R'],[-1,'L']]) wardenLimbs(sculpt,s,side);
    wardenFace(sculpt);
  } else {
    patch = sculptCourier(sculpt);
  }
  handGear(sculpt,warden);
  const mesh = sculpt.bind(warden ? 'Warden uniform and tide staff' : 'Harbor courier and tideglass sabre');
  if (patch) mesh.geometry.userData.facePatch = patch;
  return {rig, mesh};
}
