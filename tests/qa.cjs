/* Dependency-free functional smoke tests. Run: node tests/qa.cjs
 * Simulates the DOM interfaces used by script.js, including form and cart events.
 * This is not a visual browser or real WhatsApp test.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname,'..');
const read = name => fs.readFileSync(path.join(root,name),'utf8');
const html = read('index.html');
const menuSource = read('js/menu.js');
const appSource = read('js/script.js');
const menu = vm.runInNewContext(menuSource+'\nJSON.parse(JSON.stringify(MENU_PRODUCTS))');
assert.equal(menu.length,57);
assert.equal(new Set(menu.map(p=>p.id)).size,menu.length);
assert.equal(menu.find(p=>p.id==='mandi-rice').price,4500);
assert.equal(menu.find(p=>p.id==='grill-chicken-full').price,10000);
assert.equal(menu.find(p=>p.id==='traditional-drinks').price,500);
assert.equal(menu.find(p=>p.id==='white-rice').price,null);
for(const p of menu) {
  assert.ok(p.price===null || (Number.isSafeInteger(p.price)&&p.price>0));
  assert.ok(fs.existsSync(path.join(root,p.image)),p.image);
  assert.ok(fs.statSync(path.join(root,p.image)).size>100,p.image);
}
for(const m of html.matchAll(/(?:src|href)="([^"]+)"/g)){
  const ref=m[1];
  if(ref.startsWith('#')) {
    if(ref.startsWith('#i-')) assert.ok(html.includes('id="'+ref.slice(1)+'"'),ref);
    else assert.ok(html.includes('id="'+ref.slice(1)+'"'),ref);
  } else if(!/^(https?:|tel:|mailto:)/.test(ref)) assert.ok(fs.existsSync(path.join(root,ref.split('?')[0])),ref);
}
class Element {
  constructor(id='') {
    this.id=id;this.textContent='';this.innerHTML='';this.value='';this.hidden=false;this.open=false;this.disabled=false;
    this.dataset={};this.attrs={};this.listeners={};this.isConnected=true;this.classes=new Set();
    this.classList={add:x=>this.classes.add(x),remove:x=>this.classes.delete(x),contains:x=>this.classes.has(x),toggle:(x,v)=>{const next=v??!this.classes.has(x);next?this.classes.add(x):this.classes.delete(x);return next}};
  }
  addEventListener(n,f){(this.listeners[n]??=[]).push(f)}
  fire(n,e={}){for(const f of this.listeners[n]||[])f({target:this,currentTarget:this,preventDefault(){},...e})}
  setAttribute(k,v){this.attrs[k]=v} getAttribute(k){return this.attrs[k]}
  focus() {}
  closest(s){return s==='button'?this:null}
  querySelector(){return new Element()}
  querySelectorAll(){return this.inputs||[]}
  showModal(){this.open=true}
  close(){this.open=false;this.fire('close')}
  setCustomValidity(v){this.validity=v}
  reportValidity(){return (this.inputs||[]).every(i=>!i.validity)}
}
const store=new Map();let opened=[];
function app() {
  const nodes=new Map();
  const get=s=>{if(!nodes.has(s))nodes.set(s,new Element(s));return nodes.get(s)};
  const nav=['home','menu','about','catering','contact'].map(id=>{let a=new Element(id);a.setAttribute('href','#'+id);return a});
  const doc = new Element('document');
  doc.querySelector=get;
  doc.querySelectorAll=s=>s==='.nav a'?nav:s==='.filter'?[]:s==='#checkout-form,#contact-form'?[get('#checkout-form'),get('#contact-form')]:[];
  doc.body=new Element('body');doc.getElementById=id=>get('#'+id);doc.activeElement=get('#cart-open');
  const form=get('#checkout-form');
  const setup=(form,definitions)=>form.inputs=definitions.map(([name,value,type,required,minLength])=>Object.assign(new Element(),{name,value,type,required,minLength}));
  setup(form,[['name','','text',true,0],['phone','','tel',true,7],['address','','textarea',true,5],['notes','','textarea',false,0]]);
  setup(get('#contact-form'),[['name','','text',true,0],['phone','','tel',true,7],['message','','textarea',true,5]]);
  const localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};
  const window={open:url=>opened.push(url),matchMedia:()=>({addEventListener(){}}),addEventListener(){}};
  const sandbox={document:doc,localStorage,window,location:{hash:''},FormData:class {constructor(form){this.values=form.inputs.map(i=>[i.name,i.value])}[Symbol.iterator](){return this.values[Symbol.iterator]()}},setTimeout:()=>0,clearTimeout(){},console};
  vm.runInNewContext(menuSource+'\n'+appSource,sandbox);
  const click=selector=>get(selector).fire('click');
  const delegated=dataset=>doc.fire('click',{target:Object.assign(new Element(),{dataset})});
  const search=value=>{get('#search').value=value;get('#search').fire('input')};
  const count=()=>get('#cart-count').textContent;
  const setForm=(selector,values)=>{get(selector).inputs.forEach(i=>i.value=values[i.name]??'')};
  return {get,click,delegated,search,count,setForm};
}
let a=app();
assert.match(a.get('#menu-grid').innerHTML,/data-product/);
assert.doesNotMatch(a.get('#menu-grid').innerHTML,/<span class="image-credit">AI-enhanced<\/span>/);
a.delegated({category:'Rice Dishes'});
assert.equal((a.get('#menu-grid').innerHTML.match(/<article/g)||[]).length,7);
a.search('mandi');
assert.equal((a.get('#menu-grid').innerHTML.match(/<article/g)||[]).length,1);
assert.match(a.get('#menu-grid').innerHTML,/₦4,500/);
a.search('not-a-dish');assert.equal(a.get('#empty-menu').hidden,false);
a.click('#reset-filters');assert.equal(a.get('#empty-menu').hidden,true);
a.delegated({add:'mandi-rice'});assert.equal(a.count(),1);
a.delegated({qty:'mandi-rice',delta:'1'});assert.equal(a.count(),2);assert.equal(a.get('#total').textContent,'₦9,000');
a.delegated({qty:'mandi-rice',delta:'-1'});assert.equal(a.count(),1);
a.delegated({add:'traditional-drinks'});assert.equal(a.get('#total').textContent,'₦5,000');
a=app();assert.equal(a.count(),2);assert.equal(a.get('#total').textContent,'₦5,000');
a.click('#cart-open');assert.ok(a.get('#cart-dialog').open);
a.click('#checkout-open');assert.ok(a.get('#checkout-dialog').open);assert.ok(!a.get('#cart-dialog').open);
a.get('#checkout-form').fire('submit');assert.equal(opened.length,0);
a.setForm('#checkout-form',{name:'Test Customer',phone:'abc12345678',address:'Test Street',notes:'No onions'});
a.get('#checkout-form').fire('submit');assert.equal(opened.length,0);
a.setForm('#checkout-form',{name:'Test Customer',phone:'08012345678',address:'Test Street, Dutse',notes:'No onions'});
a.get('#checkout-form').fire('submit');
assert.equal(opened.length,1);
let u=new URL(opened[0]);assert.equal(u.origin+u.pathname,'https://wa.me/2349013583494');
for(const text of ['Test Customer','08012345678','Test Street, Dutse','1 × Mandi Rice','1 × Traditional Homemade Drinks','₦5,000','No onions'])assert.ok(u.searchParams.get('text').includes(text),text);
a.click('#back-to-cart');assert.ok(a.get('#cart-dialog').open);
a.delegated({remove:'traditional-drinks'});assert.equal(a.count(),1);
a.delegated({add:'white-rice'});assert.equal(a.get('#total').textContent,'To be confirmed');
assert.match(a.get('#subtotal').textContent,/₦4,500 \+ unpriced items/);
a.click('#checkout-open');a.get('#checkout-form').fire('submit');
assert.match(new URL(opened[1]).searchParams.get('text'),/unit price & line total to confirm/);
a.delegated({remove:'mandi-rice'});assert.equal(a.get('#subtotal').textContent,'To be confirmed');
a.delegated({remove:'white-rice'});assert.equal(a.count(),0);assert.equal(a.get('#checkout-open').disabled,true);
a.get('#contact-form').fire('submit');assert.equal(opened.length,2);
a.setForm('#contact-form',{name:'Test Customer',phone:'09012345678',message:'Catering enquiry'});a.get('#contact-form').fire('submit');
assert.match(new URL(opened[2]).searchParams.get('text'),/Catering enquiry/);
a.click('#menu-toggle');assert.equal(a.get('#menu-toggle').getAttribute('aria-expanded'),'true');
a.click('#menu-toggle');assert.equal(a.get('#menu-toggle').getAttribute('aria-expanded'),'false');
a.click('#quick-chat');assert.equal(new URL(opened[3]).pathname,'/2349013583494');
console.log('PASS: 57 unique products, all local asset references, catalogue prices, category and search behavior, cart add/remove/quantity, totals, storage reload, checkout and contact validation, generated WhatsApp messages, menu toggle.');
