/* Local, illustrative budget calculation. No network access, no automated form submission. */
(function () {
  "use strict";
  var plans = {
    "60-40": { book: 10, build: 50, hand: 40 },
    "80-20": { book: 20, build: 60, hand: 20 },
    "50-50": { book: 10, build: 40, hand: 50 }
  };
  var rates = { GBP: 4.5, USD: 3.67, EUR: 4, AED: 1 };
  function model(input) {
    var plan = plans[input.plan];
    var values = [input.price,input.cash,input.rate,input.registration,input.extras];
    if (!plan || !values.every(Number.isFinite) || input.price<=0 || input.price>1e9 ||
        input.cash<0 || input.cash>1e9 || input.rate<=0 || input.rate>1e4 ||
        input.registration<0 || input.registration>10 || input.extras<0 || input.extras>1e9) return null;
    var price = input.price*input.rate, cash = input.cash*input.rate;
    var book = price*plan.book/100, build = price*plan.build/100, hand = price*plan.hand/100;
    var fees = price*input.registration/100+input.extras;
    var upfront=book+fees, pre=upfront+build, initialGap=Math.max(0,upfront-cash);
    var ceiling=Math.max(0,(cash-input.extras)/((plan.book+input.registration)/100));
    return {price:price,cash:cash,book:book,build:build,hand:hand,fees:fees,upfront:upfront,pre:pre,
      initialGap:initialGap,gap:Math.max(0,pre-cash),ceiling:ceiling,plan:plan};
  }
  function findMatches(input,catalog,criteria) {
    var m=model(input);
    if (!m || !Array.isArray(catalog)) return [];
    var wanted=criteria.type||"";
    return catalog.filter(function(p){
      return p && Number.isFinite(p.price) && p.price>0 && p.price<=m.price &&
        (!wanted || (Array.isArray(p.types) && p.types.indexOf(wanted)!==-1));
    }).map(function(p){
      var upfront=p.price*(m.plan.book+input.registration)/100+input.extras;
      return {project:p,upfront:upfront,covers:upfront<=m.cash+0.001,mixedType:!!wanted&&p.types.length>1};
    }).filter(function(r){return !criteria.cashOnly||r.covers;}).sort(function(a,b){
      return a.project.price-b.project.price||a.project.name.localeCompare(b.project.name);
    });
  }
  if (typeof module !== "undefined" && module.exports) module.exports={model:model,plans:plans,rates:rates,findMatches:findMatches};
  if (typeof document === "undefined") return;
  function by(id){return document.getElementById(id);}
  var currency=by("currency"), rate=by("rate"), price=by("purchasePrice"), cash=by("cash"), plan=by("plan"),
    reg=by("registration"), extras=by("extras"), next=by("continue"), currentCurrency=currency.value;
  function num(el){return el.value.trim()===""?NaN:Number(el.value);}
  function getInput(){return {price:num(price),cash:num(cash),rate:num(rate),plan:plan.value,registration:num(reg),extras:num(extras)};}
  function money(v,c){return new Intl.NumberFormat("en-GB",{style:"currency",currency:c,maximumFractionDigits:0}).format(Math.round(v));}
  function aed(v){return "AED "+Math.round(v).toLocaleString("en-GB");}
  function convert(v){return money(v/num(rate),currency.value);}
  function renderedMoney(v){return currency.value==="AED"?aed(v):convert(v)+" · "+aed(v);}
  function set(id,v){by(id).textContent=v;}
  function renderMatches(input,m) {
    var list=by("match-list"), summary=by("match-summary"), empty=by("match-empty");
    if(!list||!summary||!empty)return;
    list.replaceChildren();empty.hidden=true;
    if(!m){summary.textContent="Enter valid budget amounts to see projects.";return;}
    var catalog=window.DOPBudgetProjects, criteria={type:by("type").value,cashOnly:by("cashFilter").checked};
    if(!Array.isArray(catalog)){summary.textContent="The project list could not load.";empty.textContent="Browse the full catalogue, or reload the calculator to try again.";empty.hidden=false;return;}
    var matches=findMatches(input,catalog,criteria);
    summary.textContent=matches.length+" catalogue "+(matches.length===1?"project":"projects")+" at or below "+renderedMoney(m.price)+(criteria.cashOnly?", with sample initial costs covered by entered cash.":".");
    if(!matches.length){
      empty.textContent="No displayed Dubai catalogue prices match these settings. Change the property type or turn off the sample upfront-cash filter to compare price-only results. Do not treat unmatched properties as affordable.";
      empty.hidden=false;return;
    }
    function append(parent,tag,txt,cls){
      var el=document.createElement(tag);el.textContent=txt;if(cls)el.className=cls;parent.appendChild(el);return el;
    }
    matches.forEach(function(r){
      var p=r.project;
      if(!/^[a-z0-9-]+\.html$/.test(p.path))return;
      var card=document.createElement("article");card.className="match-card";
      append(card,"p",p.area);
      append(card,"h3",p.name);
      append(card,"strong","Catalogue from "+renderedMoney(p.price));
      append(card,"p","Modelled booking + fees: "+renderedMoney(r.upfront)+(r.covers?" · entered cash covers this sample":" · above entered cash"));
      if(r.mixedType)append(card,"p","Mixed property types: the listed minimum may not apply to "+criteria.type.toLowerCase()+"s.");
      if(p.handover&&p.handover!=="On request"&&p.handover!=="TBA")append(card,"p","Listed handover: "+p.handover+" (subject to confirmation)");
      var a=append(card,"a","View project details","btn");a.href=p.path;list.appendChild(card);
    });
  }
  function refresh() {
    var m=model(getInput());
    document.querySelectorAll("[data-currency]").forEach(function(el){el.textContent=currency.value;});
    [price,cash,rate,reg,extras].forEach(function(el){el.setAttribute("aria-invalid",String(!el.checkValidity()||el.value.trim()===""));});
    by("invalid").hidden=!!m;by("results").hidden=!m;next.disabled=!m;
    renderMatches(getInput(),m);
    if(!m)return;
    set("upfront",currency.value==="AED"?aed(m.upfront):convert(m.upfront));set("upfrontAED",currency.value==="AED"?"Includes estimated registration and other costs":aed(m.upfront));
    [["priceResult",m.price],["booking",m.book],["fees",m.fees],["construction",m.build],["preTotal",m.pre],["gap",m.gap],["handover",m.hand],["ceiling",m.ceiling]].forEach(function(pair){set(pair[0],renderedMoney(pair[1]));});
    var status=by("status");status.className="status "+(m.initialGap>0?"shortfall":"good");
    status.textContent=m.initialGap>0?"Initial cash shortfall on this model: "+renderedMoney(m.initialGap)+". Consider a lower target price or different contract terms; do not assume a mortgage covers booking.":"Your entered cash covers the illustrative initial payment. Later obligations still need to be funded.";
    by("barBook").style.width=m.plan.book+"%";by("barBuild").style.width=m.plan.build+"%";by("barHand").style.width=m.plan.hand+"%";
  }
  currency.addEventListener("change",function(){
    var old=num(rate), newRate=rates[currency.value];
    // Preserve the approximate AED equivalent when switching currencies, using the displayed illustrative rates.
    if(Number.isFinite(old)&&old>0){[price,cash].forEach(function(el){var n=num(el);if(Number.isFinite(n))el.value=String(Math.round(n*old/newRate));});}
    currentCurrency=currency.value;rate.value=String(newRate);rate.readOnly=currentCurrency==="AED";refresh();
  });
  [rate,price,cash,reg,extras].forEach(function(el){el.addEventListener("input",refresh);});
  plan.addEventListener("change",refresh);
  by("type").addEventListener("change",refresh);
  by("cashFilter").addEventListener("change",refresh);
  function band(p){return p<1e6?"Under AED 1 million":p<2e6?"AED 1–2 million":p<4e6?"AED 2–4 million":p<7e6?"AED 4–7 million":"AED 7 million+";}
  next.addEventListener("click",function(){
    var m=model(getInput());if(!m)return;
    var notes=[
      "Illustrative budget finder summary (not an offer or affordability assessment):",
      "Target property: "+renderedMoney(m.price)+".",
      "Cash available for this purchase now: "+renderedMoney(m.cash)+".",
      "Model: "+m.plan.book+"% booking / "+m.plan.build+"% construction / "+m.plan.hand+"% handover.",
      "Estimated booking + fee reserve: "+renderedMoney(m.upfront)+".",
      "Total before handover incl. reserve: "+renderedMoney(m.pre)+".",
      "Handover balance: "+renderedMoney(m.hand)+".",
      "Purpose: "+(by("purpose").value||"Not decided")+".",
      "Handover funding: "+(by("funding").value||"Not decided")+".",
      "Exchange assumption: AED "+num(rate)+" per "+currency.value+"."
    ].join("\n");
    var href=new URL("contact.html",location.href);href.searchParams.set("area","Dubai");href.searchParams.set("via","budget-finder");
    var search=new URLSearchParams(location.search);
    ["utm_source","utm_medium","utm_campaign","utm_content","utm_term"].forEach(function(k){var v=search.get(k);if(v&&/^[a-zA-Z0-9_. -]{1,80}$/.test(v))href.searchParams.set(k,v);});
    try{sessionStorage.setItem("dophBudgetDraftV1",JSON.stringify({created:Date.now(),notes:notes,band:band(m.price),type:by("type").value,timing:by("timing").value}));}
    catch(e){by("storageNotice").textContent="Your browser cannot transfer the figures automatically. You can enter them on the next page.";by("storageNotice").hidden=false; if(!window.confirm("Your browser cannot transfer the budget summary. Continue to the enquiry form and enter it manually?"))return;}
    location.assign(href.href);
  });
  refresh();
})();
