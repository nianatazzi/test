/* Russian/Arabic trainer. Content is loaded only through the dedicated backend. */
(() => {
  "use strict";
  const script = document.currentScript;
  const PROXY = "https://us-central1-linguobyte.cloudfunctions.net/ruArTrainerProxy";
  const config = {course:"basic_ru",lesson:1,language:"ar"};
  const container = document.createElement("section");
  script?.parentNode?.insertBefore(container,script.nextSibling);
  if (!container.isConnected) document.body.append(container);
  const root = container.attachShadow({mode:"open"});
  const E = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const style = E("style", `
    :host{display:block;color:#2e1740;font:16px/1.5 system-ui,Tahoma,Arial,sans-serif}
    *{box-sizing:border-box} .wrap{max-width:640px;margin:auto;padding:16px;direction:rtl}
    .head{display:flex;align-items:center;justify-content:space-between;gap:12px}
    h2{margin:0;font-size:20px} .muted{color:#74667f;font-size:14px}
    progress{display:block;width:100%;height:7px;accent-color:#8138bb;margin:12px 0 16px}
    .card{min-height:180px;border:1px solid #e6deed;border-radius:20px;padding:24px;
      background:#fff;display:flex;flex-direction:column;gap:14px;align-items:stretch}
    .word{text-align:center;font-size:40px;font-weight:750;line-height:1.2}
    .translation{text-align:center;font-size:27px;font-weight:600;white-space:pre-wrap}
    .prompt{font-size:21px;white-space:pre-wrap;overflow-wrap:anywhere}
    .navigation{display:flex;gap:10px;margin-top:12px}.navigation button{flex:1}
    button,input{font:inherit;border:1px solid #ded5e7;border-radius:12px;padding:10px 14px;
      min-height:44px;background:white;color:#2e1740}
    button{cursor:pointer;font-weight:600}button.primary{background:#8138bb;color:white;border-color:#8138bb}
    button.selected{border-color:#8138bb;background:#f3e7fb}button:disabled{opacity:.42;cursor:default}
    button:focus-visible,input:focus-visible{outline:2px solid #8138bb;outline-offset:2px}
    input{max-width:100%;width:100%}.blank{width:7em;min-width:4em;margin:4px}
    .choices{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
    .tray{min-height:50px;border:1px dashed #ded5e7;border-radius:12px;padding:8px;display:flex;gap:8px;flex-wrap:wrap}
    audio{width:100%}.notice{font-size:13px;color:#74667f;white-space:pre-wrap}.error{color:#9e2639}
    @media(max-width:360px){.wrap{padding:10px}.card{padding:16px}.word{font-size:31px}}
  `);
  const wrap = E("main", null, "wrap");
  const head = E("header",null,"head");
  const heading = E("h2","تدريب المفردات");
  const counter = E("span","","muted"); counter.dir="ltr";
  const progress = E("progress"); progress.max=1; progress.value=0;
  const card = E("section",null,"card"); card.setAttribute("aria-live","polite");
  const navigation = E("nav",null,"navigation");
  const settings = E("div",null,"notice");
  const button = (text, fn, cls) => {
    const b=E("button",text,cls);b.type="button";b.addEventListener("click",fn);return b;
  };
  const field = (placeholder, cls) => {
    const f=E("input",null,cls);f.placeholder=placeholder;f.setAttribute("aria-label",placeholder);return f;
  };
  head.append(heading,counter);wrap.append(head,progress,card,navigation,settings);root.append(style,wrap);
  let state={...config}, deck=[], position=0, generation=0;
  const arr = x => Array.isArray(x)?x:[];
  const plain = x => typeof x==="string"?x:Array.isArray(x)?x.filter(v=>typeof v==="string").join(" · "):"";
  const local = x => {
    if(x&&typeof x==="object"&&!Array.isArray(x))return plain(x[state.language]);
    return plain(x);
  };
  const target = () => state.course.slice(-2);
  const label = (text,cls,lang) => {const e=E("div",text,cls);e.dir=lang==="ar"?"rtl":"auto";if(lang)e.lang=lang;return e};
  const addPrompt = text => {if(text)card.append(label(text,"prompt"))};
  const localeField = x => {
    const v=local(x);
    // Do not mistake a Russian/English fallback for an Arabic translation.
    return state.language==="ar" && !/[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff]/u.test(v) ? "" : v;
  };
  const supported = new Set(["wordcard","flashcard","fill_blank","multiple_choice","translate_sentence","voice_translate","mosaic","listen_pick"]);
  const aliases = {word_article:"wordcard",fill_blank_variants:"multiple_choice"};
  const canonical = e => aliases[e?.type]||e?.type;
  async function load() {
    const request=++generation;
    state={...config};deck=[];position=0;counter.textContent="";progress.value=0;
    card.replaceChildren(label("جارٍ تحميل الدرس…","prompt"));navigation.replaceChildren();settings.replaceChildren();
    try {
      const response=await fetch(PROXY,{method:"GET",headers:{Accept:"application/json"},credentials:"omit",cache:"no-store"});
      if(!response.ok)throw Error("HTTP "+response.status);
      const body=await response.json();
      if(request!==generation)return;
      const data=body?.data;
      if(data?.course!==state.course||Number(data?.lesson)!==state.lesson)throw Error("Unexpected lesson");
      deck=arr(data.exercises).filter(e=>supported.has(canonical(e)));
      if(!deck.length)throw Error("No exercises");
      heading.textContent="اللغة الروسية · الدرس "+state.lesson;
      render();
    } catch {
      if(request!==generation)return;
      card.replaceChildren(label("تعذر تحميل الدرس. يرجى المحاولة مرة أخرى.","prompt error"));
      navigation.replaceChildren(button("إعادة المحاولة",load,"primary"));
    }
  }
  function render() {
    card.replaceChildren();navigation.replaceChildren();
    progress.max=deck.length;progress.value=Math.min(position+1,deck.length);
    counter.textContent=Math.min(position+1,deck.length)+" / "+deck.length;
    if(position>=deck.length){
      card.append(label("انتهت التمارين","word"));navigation.append(button("ابدأ من جديد",()=>{position=0;render()},"primary"));return;
    }
    const ex=deck[position],c=ex.content||{},type=canonical(ex);
    if(type==="wordcard"||type==="flashcard"){
      card.append(label(plain(c.base_word),"word",target()));
      if(c.pronunciation)card.append(label(plain(c.pronunciation),"muted"));
      const answer=label(localeField(c.translations),"translation",state.language);
      answer.hidden=true;
      const reveal=button("إظهار الترجمة",()=>{answer.hidden=false;reveal.remove()});
      card.append(answer,reveal);
    }else if(type==="fill_blank"||type==="multiple_choice"){
      addPrompt(localeField(c.prompt));
      const line=E("div",null,"prompt");line.dir="auto";
      const parts=plain(c.form).split("[]");
      const slots=[];
      parts.forEach((part,i)=>{
        line.append(document.createTextNode(part));
        if(i<parts.length-1){
          const el=type==="fill_blank"?field("…","blank"):E("b"," ___ ");
          el.dir="ltr";slots.push(el);line.append(el);
        }
      });card.append(line);
      if(type==="multiple_choice")arr(c.blanks).forEach((blank,i)=>{
        const row=E("div",null,"choices");
        arr(blank.variants).forEach(v=>row.append(button(plain(v),e=>{
          [...row.children].forEach(b=>b.classList.remove("selected"));
          e.currentTarget.classList.add("selected");if(slots[i])slots[i].textContent=plain(v);
        })));card.append(row);
      });
    }else if(type==="translate_sentence"){
      addPrompt(localeField(c.source_text)); const f=field("اكتب الترجمة");f.dir="ltr";card.append(f);
    }else if(type==="voice_translate"){
      addPrompt(localeField(c.prompt));card.append(E("div","قل الترجمة بصوت عالٍ.","muted"));
    }else if(type==="mosaic"){
      addPrompt(localeField(c.prompt));
      const tray=E("div",null,"tray"),pool=E("div",null,"choices");tray.dir="ltr";pool.dir="ltr";
      arr(c.chunks).forEach(ch=>{const b=button(plain(ch),()=>{(b.parentNode===pool?tray:pool).append(b)});pool.append(b)});
      card.append(tray,pool);
    }else if(type==="listen_pick"){
      try{
        const u=new URL(ex.media?.audio_url);
        if(u.protocol==="https:"){const a=E("audio");a.controls=true;a.preload="none";a.src=u.href;card.append(a)}
      }catch{/* No safe media URL */}
      const row=E("div",null,"choices");
      arr(c.variants).forEach(v=>row.append(button(plain(v),e=>{
        [...row.children].forEach(b=>b.classList.remove("selected"));e.currentTarget.classList.add("selected");
      })));card.append(row);
    }
    const prev=button("السابق",()=>{position--;render()});prev.disabled=position===0;
    navigation.append(prev,button(position===deck.length-1?"إنهاء":"التالي",()=>{position++;render()},"primary"));
  }
  load();
})();
