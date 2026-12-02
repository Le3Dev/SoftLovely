/* estilos da retrospectiva — um só bloco, classes com prefixo rt- */
export const retroCss = `
.rt-root{position:fixed;inset:0;background:#0b0706;display:grid;place-items:center;overflow:hidden;
  font-family:ui-sans-serif,"Segoe UI",system-ui,sans-serif;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
.rt-stage{position:relative;overflow:hidden;container-type:size;
  height:100vh;height:100dvh;width:min(100vw,calc(100vh*.5625));width:min(100vw,calc(100dvh*.5625))}
@media (min-width:700px){.rt-stage{height:min(100dvh,940px);width:calc(min(100dvh,940px)*.5625);border:1px solid rgba(239,230,216,.16)}}
.rt-slide{position:absolute;inset:0;padding:calc(16cqw + 4cqh) 7cqw 7cqw;display:flex;flex-direction:column;
  background:var(--bg);color:var(--fg);animation:rt-in .45s cubic-bezier(.2,.7,.2,1) both;overflow:hidden}
.rt-slide::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.5;
  background:repeating-linear-gradient(0deg,transparent 0 5cqw,var(--rule) 5cqw calc(5cqw + 1px))}
.rt-slide>*{position:relative}
.rt-serif{font-family:Georgia,"Iowan Old Style","Palatino Linotype",Palatino,serif}
.rt-mono{font-family:ui-monospace,"Cascadia Mono",Consolas,Menlo,monospace;letter-spacing:.14em;text-transform:uppercase}
.rt-kick{font-size:3cqw;color:var(--mut)}
.rt-side{position:absolute!important;right:2.2cqw;top:50%;writing-mode:vertical-rl;transform:translateY(-50%) rotate(180deg);font-size:2.4cqw;color:var(--mut);opacity:.8}
.rt-acc{color:var(--acc)}
.rt-h{font-weight:400;line-height:.95;letter-spacing:-.03em;margin:0}
.rt-p{font-size:4.2cqw;line-height:1.45;color:var(--mut);margin:0}

/* topo: barras + comandos */
.rt-top{position:absolute;z-index:20;left:0;right:0;top:0;padding:3.2cqw 4cqw 0;color:var(--fg);transition:color .3s}
.rt-bars{display:flex;gap:1.2cqw}
.rt-bar{flex:1;height:.9cqw;min-height:3px;background:currentColor;opacity:.28;border-radius:2px;overflow:hidden;position:relative}
.rt-bar i{position:absolute;inset:0;background:currentColor;transform-origin:left;transform:scaleX(0)}
.rt-bar.done{opacity:1}.rt-bar.done i{transform:scaleX(1)}
.rt-row{display:flex;align-items:center;justify-content:space-between;margin-top:2.4cqw}
.rt-ibtn{min-width:44px;min-height:44px;display:grid;place-items:center;background:none;border:0;color:inherit;cursor:pointer;border-radius:50%}
.rt-ibtn:hover{background:rgba(127,127,127,.18)}
.rt-ibtn:focus-visible,.rt-btn:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.rt-btn{min-height:48px;padding:0 5cqw;display:inline-flex;align-items:center;justify-content:center;gap:2cqw;cursor:pointer;
  font:inherit;font-size:3.1cqw;letter-spacing:.14em;text-transform:uppercase;text-decoration:none;
  background:var(--fg);color:var(--bg);border:1px solid var(--fg);transition:transform .2s cubic-bezier(.2,.7,.2,1),background .2s,color .2s}
.rt-btn:hover{transform:translateY(-2px)}.rt-btn:active{transform:translateY(0) scale(.98)}
.rt-btn.ghost{background:transparent;color:var(--fg)}
.rt-btn:disabled{opacity:.4;cursor:not-allowed;transform:none}
.rt-paused .rt-slide *{animation-play-state:paused!important}
.rt-pausemark{position:absolute;z-index:25;left:50%;bottom:4cqw;transform:translateX(-50%);font-size:2.6cqw;padding:1.4cqw 3cqw;
  background:var(--fg);color:var(--bg)}

/* 1 abertura: odômetro */
.rt-odo{display:flex;font-size:30cqw;line-height:1;margin-top:auto;font-variant-numeric:tabular-nums}
.rt-col{height:1em;overflow:hidden;width:.62em;position:relative}
.rt-col>div{display:flex;flex-direction:column;transition:transform 1.9s cubic-bezier(.16,.8,.2,1)}
.rt-col span{height:1em;display:block;text-align:center}
.rt-name{font-size:12cqw;font-style:italic;line-height:1;margin:3cqw 0 0;letter-spacing:-.02em}
.rt-rule{height:1px;background:var(--fg);opacity:.5;margin:5cqw 0 3cqw;transform-origin:left;animation:rt-line 1.2s .6s cubic-bezier(.2,.7,.2,1) both}
.rt-fade{animation:rt-up .8s cubic-bezier(.2,.7,.2,1) both}

/* 2 tempo */
.rt-big{font-size:25cqw;line-height:.88;letter-spacing:-.05em;font-variant-numeric:tabular-nums}
.rt-count{border-top:1px solid var(--fg);padding:2cqw 0 4cqw;display:flex;justify-content:space-between;align-items:flex-end}
.rt-count .rt-big{font-size:21cqw}
.rt-count small{font-size:3cqw;color:var(--mut);padding:0 0 2.5cqw 5cqw}
.rt-open .rt-odo{font-size:34cqw;margin-top:3cqw}

/* 3 cartas */
.rt-table{position:relative;flex:1;margin:0 -3cqw}
.rt-card{position:absolute;left:50%;top:50%;width:46cqw;aspect-ratio:3/4;margin:-30cqw 0 0 -23cqw;background:#f4ecdf;color:#1a120e;
  padding:3.4cqw;display:flex;flex-direction:column;box-shadow:0 1.2cqw 4cqw rgba(0,0,0,.45);border:1px solid rgba(0,0,0,.15);
  transition:transform 1s cubic-bezier(.2,.8,.2,1),opacity .6s,filter .6s}
.rt-card .ph{flex:1;background:#d8cbb8 center/cover;margin:2cqw 0;min-height:0}
.rt-card b{font-weight:400;font-size:4.6cqw;line-height:1.1}
.rt-card em{font-size:2.4cqw;color:#6c5d50;font-style:normal}
.rt-card.hl{box-shadow:0 2cqw 7cqw rgba(0,0,0,.6),0 0 0 .6cqw var(--acc)}
.rt-cap{min-height:19cqw}

/* 4 mosaico */
.rt-mosaic{position:relative;flex:1;display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;gap:1.4cqw;margin-top:4cqw}
.rt-tile{background:#2a1f1a center/cover;animation:rt-pop .5s cubic-bezier(.2,.9,.3,1.2) both}
.rt-reveal{position:absolute;inset:0;background:#000 center/cover;clip-path:inset(50% 50% 50% 50%);transition:clip-path 1.5s cubic-bezier(.7,0,.2,1);border:1px solid var(--fg)}
.rt-reveal.on{clip-path:inset(0 0 0 0)}
.rt-reveal figcaption{position:absolute;left:0;right:0;bottom:0;padding:10cqw 4cqw 4cqw;color:#f4ecdf;background:linear-gradient(transparent,rgba(0,0,0,.78));font-size:4cqw}

/* 5 vinil */
.rt-vinyl{position:relative;width:74cqw;aspect-ratio:1;margin:6cqw auto 0;border-radius:50%;
  background:repeating-radial-gradient(circle,#161110 0 .5cqw,#221a17 .5cqw 1cqw);box-shadow:0 3cqw 8cqw rgba(0,0,0,.35);animation:rt-spin 5s linear infinite;animation-play-state:paused}
.rt-vinyl.on{animation-play-state:running}
.rt-vinyl::after{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 20deg,transparent,rgba(255,255,255,.1),transparent 30%,transparent 50%,rgba(255,255,255,.08),transparent 80%)}
.rt-label{position:absolute;inset:29%;border-radius:50%;background:var(--acc) center/cover;display:grid;place-items:center;border:.8cqw solid #161110}
.rt-label::after{content:"";width:3cqw;height:3cqw;border-radius:50%;background:#efe6d8;border:.6cqw solid #161110}
.rt-arm{position:absolute;right:2cqw;top:20cqw;width:1.2cqw;height:42cqw;background:var(--fg);transform-origin:50% 0;transform:rotate(18deg);transition:transform .8s cubic-bezier(.3,.8,.2,1);z-index:2}
.rt-arm.on{transform:rotate(-6deg)}
.rt-arm::after{content:"";position:absolute;bottom:-1cqw;left:-1.4cqw;width:4cqw;height:6cqw;background:var(--fg)}

/* 6 meses */
.rt-months{display:grid;grid-template-columns:repeat(4,1fr);gap:2cqw;margin:5cqw 0}
.rt-m{aspect-ratio:1;border:1px solid var(--rule2);display:flex;flex-direction:column;justify-content:space-between;padding:2cqw;font-size:2.8cqw;color:var(--mut);
  transition:background .25s,color .25s,transform .5s cubic-bezier(.2,.9,.3,1.3),border-color .25s}
.rt-m.has{border-color:var(--fg);color:var(--fg)}
.rt-m.cur{background:var(--fg);color:var(--bg)}
.rt-m.win{background:var(--acc);color:var(--bg);border-color:var(--acc);transform:scale(1.14);z-index:2}
.rt-m .dots{display:flex;gap:.7cqw;flex-wrap:wrap}.rt-m .dots i{width:1.6cqw;height:1.6cqw;border-radius:50%;background:currentColor}

/* 7 fogos */
.rt-fw{position:absolute!important;inset:0;width:100%;height:100%;pointer-events:none}
.rt-next{font-size:44cqw;line-height:.8;letter-spacing:-.06em;margin-top:auto;padding-bottom:6cqw}

/* 8 card */
.rt-final{align-items:center;padding-top:calc(15cqw + 3cqh);gap:3cqw}
.rt-cv{flex:1;min-height:0;aspect-ratio:9/16;max-width:100%;box-shadow:0 2cqw 7cqw rgba(0,0,0,.55);outline:1px solid var(--rule2)}
.rt-cv canvas{width:100%;height:100%;display:block}
.rt-actions{display:flex;flex-wrap:wrap;gap:2cqw;justify-content:center}

/* teaser e botão da página do casal */
.rt-tz{position:relative;padding:14vh 6vw;background:#120c0a;color:#efe6d8;overflow:hidden;border-top:1px solid rgba(239,230,216,.14)}
.rt-tz-in{max-width:1080px;margin:0 auto;display:grid;gap:8vw;align-items:center}
@media (min-width:820px){.rt-tz-in{grid-template-columns:1.1fr .9fr;gap:5vw}}
.rt-tz-year{font-family:Georgia,"Iowan Old Style",serif;font-size:clamp(88px,22vw,230px);line-height:.85;letter-spacing:-.05em;margin:.1em 0 0}
.rt-tz-prev{position:relative;aspect-ratio:9/14;max-width:300px;width:100%;margin:0 auto;background:#efe6d8;color:#1a120e;padding:6%;display:flex;flex-direction:column;
  box-shadow:0 20px 60px rgba(0,0,0,.5);transform:rotate(3deg)}
.rt-fab{position:fixed;z-index:49;right:12px;bottom:12px;min-height:44px;display:flex;align-items:center;gap:8px;padding:0 14px;
  background:#efe6d8;color:#1a120e;border:1px solid #1a120e;font:600 11px/1 ui-monospace,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;text-decoration:none;
  transition:transform .2s cubic-bezier(.2,.7,.2,1)}
.rt-fab:hover{transform:translateY(-2px)}.rt-fab:focus-visible{outline:2px solid #fff;outline-offset:2px}
@media (min-width:768px){.rt-fab{right:20px;bottom:20px}}

@keyframes rt-in{from{opacity:0;transform:scale(1.02)}to{opacity:1;transform:none}}
@keyframes rt-up{from{opacity:0;transform:translateY(3cqw)}to{opacity:1;transform:none}}
@keyframes rt-line{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes rt-pop{from{opacity:0;transform:scale(.3) rotate(-8deg)}to{opacity:1;transform:none}}
@keyframes rt-spin{to{transform:rotate(360deg)}}
.rt-reduce *{animation-duration:.01ms!important;transition-duration:.01ms!important}
`
