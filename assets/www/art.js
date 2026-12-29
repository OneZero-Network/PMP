/* Original 3D-style drawings, made from simple shaded solids. No external images. */
var ART=(function(){
 var id=0,defs='';
 function mix(h,a){var n=parseInt(h.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,t=a<0?0:255,p=Math.abs(a);function f(c){return Math.round(c+(t-c)*p);}return'rgb('+f(r)+','+f(g)+','+f(b)+')';}
 function grad(a,b,x2,y2){var k='g'+(++id);defs+='<linearGradient id="'+k+'" x1="0" y1="0" x2="'+x2+'" y2="'+y2+'"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';return'url(#'+k+')';}
 function rad(c){var k='r'+(++id);defs+='<radialGradient id="'+k+'" cx=".35" cy=".28" r=".8"><stop offset="0" stop-color="'+mix(c,.62)+'"/><stop offset=".5" stop-color="'+c+'"/><stop offset="1" stop-color="'+mix(c,-.24)+'"/></radialGradient>';return'url(#'+k+')';}
 function P(p,f){return'<path d="M'+p.map(function(q){return q[0].toFixed(1)+' '+q[1].toFixed(1);}).join('L')+'Z" fill="'+f+'" stroke="'+f+'" stroke-width=".6" stroke-linejoin="round"/>';}
 /* isometric box; x,y = front bottom corner; w right, d left, h up */
 function box(x,y,w,d,h,c){var a=.866,b=.5,R=[x+w*a,y-w*b],L=[x-d*a,y-d*b],B=[x+(w-d)*a,y-(w+d)*b];function u(q){return[q[0],q[1]-h];}
  return P([[x,y],R,u(R),[x,y-h]],grad(mix(c,-.06),mix(c,-.26),0,1))+P([[x,y],L,u(L),[x,y-h]],grad(mix(c,.2),mix(c,-.04),0,1))+P([[x,y-h],u(R),u(B),u(L)],grad(mix(c,.62),mix(c,.34),1,1));}
 function cyl(x,y,r,h,c){var e=r*.42;return'<path d="M'+(x-r)+' '+(y-h)+'V'+y+'A'+r+' '+e+' 0 0 0 '+(x+r)+' '+y+'V'+(y-h)+'Z" fill="'+grad(mix(c,.22),mix(c,-.24),1,0)+'"/><ellipse cx="'+x+'" cy="'+(y-h)+'" rx="'+r+'" ry="'+e+'" fill="'+grad(mix(c,.68),mix(c,.3),1,1)+'"/>';}
 function ball(x,y,r,c){return'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+rad(c)+'"/>';}
 function shade(x,y,rx,ry){return'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="#134A40" opacity=".10"/>';}
 function pawn(x,y,s,c){return shade(x+4*s,y+1*s,21*s,8*s)+'<path d="M'+(x-18*s)+' '+y+'C'+(x-18*s)+' '+(y-20*s)+' '+(x-8*s)+' '+(y-28*s)+' '+(x-7*s)+' '+(y-42*s)+'H'+(x+7*s)+'C'+(x+8*s)+' '+(y-28*s)+' '+(x+18*s)+' '+(y-20*s)+' '+(x+18*s)+' '+y+'A'+18*s+' '+7*s+' 0 0 1 '+(x-18*s)+' '+y+'Z" fill="'+grad(mix(c,.36),mix(c,-.2),1,.3)+'"/>'+ball(x,y-50*s,14*s,c);}
 var M='#35A08F',S='#7FB0EA',A='#F3A961',W='#EDF3F1',V='#9BD6C6',I='#33564F';
 function coin(x,y,c){return cyl(x,y,26,8,c);}
 function flag(x,y,c){return'<rect x="'+(x-2)+'" y="'+(y-58)+'" width="4" height="58" rx="2" fill="'+I+'"/><path d="M'+(x+2)+' '+(y-57)+'q13 -7 25 0t18 0v23q-9 6 -19 0t-24 0Z" fill="'+grad(mix(c,.3),mix(c,-.12),1,1)+'"/>';}
 function bubble(x,y,w,h,c,dir){return'<path d="M'+(x+12)+' '+y+'h'+(w-24)+'q12 0 12 12v'+(h-24)+'q0 12 -12 12h'+(dir>0?-(w-46):-(6))+'l-14 15 0 -15h'+(dir>0?-8:-(w-44))+'q-12 0 -12 -12v-'+(h-24)+'q0 -12 12 -12Z" fill="'+grad(mix(c,.5),mix(c,-.05),1,1)+'"/>';}
 var scenes={
 foundation:function(){return shade(122,146,86,16)+box(120,148,44,44,24,M)+box(82,126,32,32,22,S)+box(160,128,32,32,22,A)+box(120,112,36,36,24,V)+flag(120,72,A);},
 scope:function(){return shade(120,146,84,15)+box(120,150,62,62,9,W)+cyl(120,104,46,8,S)+cyl(120,96,31,8,W)+cyl(120,88,17,8,A)+'<path d="M120 82L170 34" stroke="'+I+'" stroke-width="5" stroke-linecap="round"/><path d="M164 26l18 -9 -3 19 -10 4Z" fill="'+M+'"/>';},
 schedule:function(){return shade(116,150,80,13)+box(100,150,18,78,74,W)+P([[32.5,111],[100,150],[100,136],[32.5,97]].map(function(q){return[q[0],q[1]-61];}),M)+[0,1,2].map(function(r){return[0,1,2,3].map(function(c){var x=41+c*14.5,y=71+c*8.4+r*16.5;return P([[x,y],[x+9,y+5.2],[x+9,y+15.2],[x,y+10]],r==1&&c==2?A:mix(S,.35));}).join('');}).join('')+ball(168,110,36,V)+'<circle cx="168" cy="110" r="26" fill="#fff"/><path d="M168 94v17l11 8" stroke="'+I+'" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';},
 cost:function(){return shade(120,146,86,15)+[0,1,2,3].map(function(i){return coin(74,142-i*11,A);}).join('')+[0,1,2,3,4,5,6].map(function(i){return coin(124,148-i*11,i%2?M:V);}).join('')+[0,1].map(function(i){return coin(174,142-i*11,S);}).join('')+ball(174,98,15,A);},
 resource:function(){return shade(120,148,92,15)+box(178,140,32,32,32,A)+pawn(74,140,.98,S)+pawn(122,146,1.25,M)+cyl(178,92,13,17,W);},
 quality:function(){return shade(120,150,58,12)+'<path d="M96 96l-19 52 23 -7 13 16 14 -47Z" fill="'+grad(mix(S,.3),mix(S,-.15),0,1)+'"/><path d="M144 96l19 52 -23 -7 -13 16 -14 -47Z" fill="'+grad(mix(S,.1),mix(S,-.26),0,1)+'"/>'+ball(120,74,47,A)+'<circle cx="120" cy="74" r="33" fill="'+grad('#fff',mix(A,.55),1,1)+'"/><path d="M103 75l12 12 23 -25" stroke="'+M+'" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';},
 integration:function(){return shade(120,148,92,15)+box(120,112,36,36,24,S)+box(80,136,36,36,24,V)+box(160,136,36,36,24,A)+box(120,160,36,36,24,M)+ball(120,80,13,'#F7F9F8');},
 stakeholder:function(){return shade(120,150,86,13)+pawn(72,146,1,M)+pawn(168,146,1,A)+bubble(38,14,86,50,S,1)+bubble(128,32,74,42,V,-1)+[0,1,2].map(function(i){return ball(62+i*19,39,5,'#FFFFFF');}).join('');},
 people:function(){return shade(120,150,92,15)+pawn(62,138,.92,V)+pawn(178,138,.92,S)+pawn(98,146,1.02,A)+pawn(144,148,1.18,M);},
 business:function(){return shade(122,150,88,14)+box(66,146,28,28,28,S)+box(108,146,28,28,54,V)+box(150,146,28,28,82,M)+'<path d="M42 84L84 62 112 70 168 24" fill="none" stroke="'+A+'" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M154 19l25 -5 -5 25Z" fill="'+A+'" stroke="'+A+'" stroke-width="4" stroke-linejoin="round"/>';},
 trophy:function(){return shade(120,152,62,12)+box(120,158,38,38,18,W)+cyl(120,120,11,20,A)+'<path d="M76 38q-24 2 -18 24q6 20 32 22M164 38q24 2 18 24q-6 20 -32 22" fill="none" stroke="'+mix(A,-.08)+'" stroke-width="8" stroke-linecap="round"/><path d="M74 24h92q2 66 -36 80h-20q-38 -14 -36 -80Z" fill="'+grad(mix(A,.5),mix(A,-.2),1,.4)+'"/><ellipse cx="120" cy="24" rx="46" ry="11" fill="'+mix(A,-.28)+'"/><path d="M120 44l6 13 14 1.500 -10.500 9.500 3 14 -12.500 -7 -12.500 7 3 -14 -10.500 -9.500 14 -1.500Z" fill="#fff" opacity=".92"/>';},
 rest:function(){return shade(120,150,84,13)+cyl(104,146,36,50,M)+'<path d="M138 106q30 -4 28 16t-32 18" fill="none" stroke="'+mix(M,-.1)+'" stroke-width="9" stroke-linecap="round"/><ellipse cx="104" cy="96" rx="29" ry="11" fill="#7A5233"/><path d="M92 78q-9 -12 0 -23t0 -23M114 76q-9 -12 0 -23t0 -23" stroke="'+V+'" stroke-width="6" fill="none" stroke-linecap="round"/>'+ball(186,52,20,A);},
 standard:function(){return shade(120,150,84,13)+box(120,150,74,50,12,M)+box(120,136,74,50,10,W)+box(120,124,70,46,12,S)+box(120,110,70,46,9,W)+box(120,99,64,42,11,A)+ball(120,58,12,V);},
 process:function(){return shade(120,152,92,14)+[[0,0,S],[1,0,V],[2,0,A],[0,1,M],[1,1,S],[2,1,V],[0,2,A],[1,2,M],[2,2,S]].sort(function(a,b){return(b[0]+b[1])-(a[0]+a[1]);}).map(function(c,i){return box(120+(c[0]-c[1])*28,150-(c[0]+c[1])*16,26,26,[34,14,24][(c[0]+2*c[1])%3],c[2]);}).join('');},
 tools:function(){return shade(120,150,86,13)+box(120,150,62,40,34,M)+box(120,114,66,44,8,V)+cyl(104,86,5,38,A)+ball(104,46,11,A)+cyl(136,90,6,30,S)+box(136,60,16,16,14,S);},
 ai:function(){return shade(120,150,80,13)+box(120,150,66,66,12,I)+box(120,136,46,46,16,M)+box(120,118,26,26,10,V)+ball(120,78,17,A)+ball(58,78,8,S)+ball(182,78,8,S)+'<path d="M66 78H103M137 78H174" stroke="'+S+'" stroke-width="4" stroke-linecap="round"/>';},
 case_:function(){return shade(122,152,84,13)+'<path d="M104 74v-14q0 -8 8 -8h26q8 0 8 8v14" fill="none" stroke="'+I+'" stroke-width="8" transform="rotate(-4 125 60)"/>'+box(100,152,84,28,56,A)+box(133,138,12,3,16,W);},
 focus:function(){return shade(120,152,74,13)+cyl(120,146,58,10,S)+cyl(120,134,44,10,W)+cyl(120,122,30,10,M)+cyl(120,110,15,10,A)+'<path d="M120 104L176 28" stroke="'+I+'" stroke-width="6" stroke-linecap="round"/><path d="M170 20l22 -12 -3 25 -14 7Z" fill="'+A+'"/>'+ball(58,70,9,V)+ball(76,46,6,S);},
 path:function(){return shade(120,152,96,13)+box(56,156,38,38,14,V)+box(112,140,38,38,30,S)+box(166,124,38,38,46,M)+pawn(56,122,.62,A)+flag(166,58,A);}
 };
 var map=['foundation','scope','schedule','cost','resource','quality','integration','stakeholder','people','business','standard','process','tools','ai','focus','case_'];
 function draw(n,cls){defs='';var b=(scenes[n]||scenes.path)();return'<svg class="'+(cls||'art')+'" viewBox="0 -8 240 180" aria-hidden="true"><defs>'+defs+'</defs>'+b+'</svg>';}
 return{draw:draw,mod:function(i,c){return draw(map[i],c);},names:map};
})();
