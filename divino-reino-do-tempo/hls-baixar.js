/* baixa uma fonte HLS (.m3u8) e monta arquivos pro acervo: vídeo .mp4, todos os áudios e legendas. Sem recodificar. */
(function(g){
function attrs(s){var o={},re=/([A-Z0-9-]+)=("[^"]*"|[^,]*)/g,m;while((m=re.exec(s)))o[m[1]]=m[2].replace(/^"|"$/g,'');return o}
function abs(u,base){return new URL(u,base).href}
function master(t,base){
  var v=[],a=[],s=[],L=t.split(/\r?\n/);
  L.forEach(function(l,i){
    if(/^#EXT-X-MEDIA:/.test(l)){var x=attrs(l.slice(13));var it={grupo:x['GROUP-ID'],nome:x.NAME||x.LANGUAGE||'',lang:x.LANGUAGE||'',def:x.DEFAULT==='YES',forcada:x.FORCED==='YES',url:x.URI?abs(x.URI,base):null};if(x.TYPE==='AUDIO')a.push(it);else if(x.TYPE==='SUBTITLES'&&it.url)s.push(it)}
    else if(/^#EXT-X-STREAM-INF:/.test(l)){var y=attrs(l.slice(18)),j=i+1;while(L[j]!=null&&(!L[j].trim()||L[j][0]==='#'))j++;if(L[j])v.push({url:abs(L[j].trim(),base),alt:+((y.RESOLUTION||'').split('x')[1]||0),bw:+y.BANDWIDTH||0,codecs:y.CODECS||'',audio:y.AUDIO,subs:y.SUBTITLES})}
  });
  return {v:v,a:a,s:s};
}
/* maior qualidade até 1080p, de preferência H.264 */
function escolhe(v){
  var ok=v.filter(function(x){return x.alt<=1100});if(!ok.length)ok=v.slice().sort(function(p,q){return p.alt-q.alt}).slice(0,1);
  var h=function(x){return /hvc1|hev1|dvh/.test(x.codecs)?0:1};
  return ok.sort(function(p,q){return q.alt-p.alt||h(q)-h(p)||q.bw-p.bw})[0];
}
function media(t,base){
  var segs=[],mapa=null,br=null,ult={},fim=/#EXT-X-ENDLIST/.test(t);
  function faixa(s,u){var p=s.split('@'),n=+p[0],o=p[1]!=null?+p[1]:(ult[u]||0);ult[u]=o+n;return [o,o+n-1]}
  t.split(/\r?\n/).forEach(function(l){
    l=l.trim();if(!l)return;
    if(/^#EXT-X-KEY:/.test(l)){if(attrs(l.slice(11)).METHOD!=='NONE')throw new Error('essa fonte é protegida (criptografada) e não pode ser baixada')}
    else if(/^#EXT-X-MAP:/.test(l)){var x=attrs(l.slice(11)),u=abs(x.URI,base),m={url:u,faixa:x.BYTERANGE?faixa(x.BYTERANGE,u):null};if(mapa&&(mapa.url!==m.url||String(mapa.faixa)!==String(m.faixa)))throw new Error('essa fonte muda de formato no meio e não dá pra juntar');mapa=m}
    else if(/^#EXT-X-BYTERANGE:/.test(l))br=l.slice(17);
    else if(l[0]!=='#'){var s=abs(l,base);segs.push({url:s,faixa:br?faixa(br,s):null});br=null}
  });
  if(!fim)throw new Error('é uma transmissão ao vivo, não um vídeo completo');
  if(!segs.length)throw new Error('lista vazia');
  return {mapa:mapa,segs:segs};
}
function semId3(b){var u=new Uint8Array(b),i=0;while(u.length>i+10&&u[i]===73&&u[i+1]===68&&u[i+2]===51)i+=10+((u[i+6]&127)<<21|(u[i+7]&127)<<14|(u[i+8]&127)<<7|(u[i+9]&127));return i?u.subarray(i):u}
function juntaVtt(partes){
  var vistos={},out=[],base=null;
  function seg(s){var p=s.split(':').map(Number),r=0;p.forEach(function(n){r=r*60+n});return r}
  function ts(x){x=Math.max(0,x);var h=Math.floor(x/3600),m=Math.floor(x%3600/60),s=(x%60).toFixed(3);return (h<10?'0':'')+h+':'+(m<10?'0':'')+m+':'+(x%60<10?'0':'')+s}
  partes.forEach(function(t){
    var off=0,m=t.match(/X-TIMESTAMP-MAP=([^\r\n]+)/);
    if(m){var mp=m[1].match(/MPEGTS:(\d+)/),lc=m[1].match(/LOCAL:([\d:.]+)/);if(mp){if(base===null)base=+mp[1];off=(+mp[1]-base)/90000-(lc?seg(lc[1]):0)}}
    t.replace(/\r/g,'').split(/\n{2,}/).forEach(function(bl){
      var L=bl.split('\n'),i=L.findIndex(function(l){return l.indexOf('-->')>-1});if(i<0)return;
      var tm=L[i].match(/([\d:.]+)\s*-->\s*([\d:.]+)(.*)/);if(!tm)return;
      var c=ts(seg(tm[1])+off)+' --> '+ts(seg(tm[2])+off)+tm[3]+'\n'+L.slice(i+1).join('\n').trim();
      if(!vistos[c]){vistos[c]=1;out.push(c)}
    });
  });
  return out.length?'WEBVTT\n\n'+out.join('\n\n')+'\n':'';
}
/* o={pega(url,faixa)->Promise<ArrayBuffer>, MB:Mediabunny, prog(texto,fração)} */
function baixar(url,o){
  var texto=function(u){return o.pega(u).then(function(b){return new TextDecoder().decode(b)})};
  function partes(pl,rot){
    var N=pl.segs.length,out=new Array(N),i=0,feitos=0;
    function um(k,t){var s=pl.segs[k];return o.pega(s.url,s.faixa).catch(function(e){if(t<4)return new Promise(function(r){setTimeout(r,1200*t)}).then(function(){return um(k,t+1)});throw e})}
    function w(){if(i>=N)return Promise.resolve();var k=i++;return um(k,1).then(function(b){out[k]=b;feitos++;o.prog('Baixando '+rot+'… '+Math.round(feitos/N*100)+'%',feitos/N);return w()})}
    return Promise.all([w(),w(),w(),w(),w(),w(),w(),w(),w(),w()]).then(function(){return out});
  }
  function mp4(u,rot,soAudio){
    return texto(u).then(function(t){var pl=media(t,u);
      return Promise.all([pl.mapa?o.pega(pl.mapa.url,pl.mapa.faixa):null,partes(pl,rot)]);
    }).then(function(r){
      var lista=r[0]?[r[0]].concat(r[1]):r[1].map(semId3);
      var M=o.MB,input=new M.Input({formats:M.ALL_FORMATS,source:new M.BlobSource(new Blob(lista))}),alvo=new M.BufferTarget(),
        output=new M.Output({format:new M.Mp4OutputFormat({fastStart:'in-memory'}),target:alvo});
      o.prog('Montando '+rot+'…',1);
      var cfg={input:input,output:output};if(soAudio)cfg.video={discard:true};
      return M.Conversion.init(cfg).then(function(c){
        var ruim=(c.discardedTracks||[]).filter(function(d){return d.reason!=='discarded_by_user'});
        if(!c.isValid||ruim.length)throw new Error('não consegui converter '+rot+' ('+(ruim[0]?ruim[0].reason:'formato não suportado')+')');
        return c.execute();
      }).then(function(){return new Blob([alvo.buffer],{type:soAudio?'audio/mp4':'video/mp4'})});
    });
  }
  return texto(url).then(function(t){
    var m=master(t,url),v=m.v.length?escolhe(m.v):{url:url},R={video:null,audios:[],legendas:[],falhas:[]};
    var auds=m.a.filter(function(a){return a.grupo===v.audio}),subs=m.s.filter(function(s){return !v.subs||s.grupo===v.subs});
    return mp4(v.url,'o vídeo').then(function(b){R.video=b;
      var ch=Promise.resolve();
      /* áudios: todos precisam vir; sem URI = é o que já está dentro do vídeo */
      auds.forEach(function(a){ch=ch.then(function(){if(!a.url||a.url===v.url){R.audios.push({nome:a.nome,lang:a.lang,def:a.def,blob:null});return}
        return mp4(a.url,'o áudio '+a.nome,true).then(function(x){R.audios.push({nome:a.nome,lang:a.lang,def:a.def,blob:x})})})});
      subs.forEach(function(s){ch=ch.then(function(){return texto(s.url).then(function(t){
        if(/^\s*WEBVTT/.test(t))return [t];var pl=media(t,s.url);return partes(pl,'a legenda '+s.nome).then(function(p){return p.map(function(b){return new TextDecoder().decode(b)})});
      }).then(function(p){var x=juntaVtt(p);if(x)R.legendas.push({nome:s.nome+(s.forcada?' (placas)':''),lang:s.lang,texto:x});else R.falhas.push(s.nome)}).catch(function(){R.falhas.push(s.nome)})})});
      return ch.then(function(){return R});
    });
  });
}
g.HLSDL={baixar:baixar};
})(typeof window!=='undefined'?window:globalThis);
