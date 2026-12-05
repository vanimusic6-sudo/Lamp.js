const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const src=fs.readFileSync('capsule-online.js','utf8');const helper=src.slice(src.indexOf('  function csoNativeSurface('),src.indexOf('  function component(object) {'));const create=win=>new Function('window',helper+';return csoNativeSurface;')(win);test('native surface keeps handlers and stream information outside the model',()=>{const owner={},native=create({CinemaNative:{onlineVersion:1}})(owner,'series','Test');let clicked=0;native.publish({entries:[{key:'ep:1',title:'One',url:'secret',run:()=>clicked++,progress:25}]});const a=owner.cinemaOnlineSnapshot();assert.equal(JSON.stringify(a).includes('secret'),false);assert.equal(a.entries[0].progress,25);assert.equal(owner.cinemaOnlineAction('ep:1',a.revision,false),true);assert.equal(clicked,1);native.publish({entries:[{key:'ep:2',title:'Two',run:()=>clicked++}]});assert.equal(owner.cinemaOnlineAction('ep:2',a.revision,false),false);});test('unsupported host retains legacy renderer',()=>assert.equal(create({})( {},'series','Test'),null));

test('local native player commands are scoped and accept only bounded values',()=>{
 const start=src.indexOf('      if(cinemaOffline){\n        this.cinemaOfflineSnapshot='),end=src.indexOf('      function leave()',start);
 assert.ok(start>=0&&end>start);
 const install=new Function('ctx',`with(ctx){ ${src.slice(start,end)} }`);
 const owner={},id='a'.repeat(32),row={id,series:true,season:1,episode:2,mediaTitle:'Film'},video={duration:100,currentTime:12,paused:true,playbackRate:1,readyState:4,ended:false};
 let crop=false,steps=0,backs=0,started=0;
 const ctx={cinemaOffline:true,offlineOwner:owner,dead:false,activeScreen:true,generation:7,row,rows:[row],video,started:true,failure:false,autoNext:true,root:{hasClass:()=>crop,toggleClass:()=>{crop=!crop}},message:{text:()=>''},L:{Activity:{active:()=>({activity:{component:owner}}),backward:()=>backs++}},orderedLocal:()=>[row],savedEpisodeTitle:()=> 'Серия 2',savedDetails:()=> '1080p',savedDuration:()=>100,step:()=>{steps++;return true},seek:d=>{video.currentTime+=d},updateTime:()=>{},tryPlay:()=>{started++},release:()=>{},prepare:()=>{},switchTo:()=>{}};
 install.call(owner,ctx);
 let snap=owner.cinemaOfflineSnapshot();assert.equal(snap.position,12);assert.equal(snap.episodes.length,1);assert.equal(JSON.stringify(snap).includes('blob:'),false);
 assert.equal(owner.cinemaOfflineCommand('seek','101',7),false);assert.equal(owner.cinemaOfflineCommand('seek','20',7),true);assert.equal(video.currentTime,20);
 assert.equal(owner.cinemaOfflineCommand('speed','9',7),false);assert.equal(owner.cinemaOfflineCommand('speed','1.25',7),true);assert.equal(video.playbackRate,1.25);
 assert.equal(owner.cinemaOfflineCommand('fit','',7),true);assert.equal(crop,true);assert.equal(owner.cinemaOfflineCommand('back','',6),false);
 assert.equal(owner.cinemaOfflineCommand('playpause','',7),true);assert.equal(started,1);
 ctx.L.Activity.active=()=>({activity:{component:{}}});assert.equal(owner.cinemaOfflineCommand('back','',7),false);assert.equal(backs,0);
});
