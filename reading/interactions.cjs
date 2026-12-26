/* Optional offline DOM regression. Use jsdom 26 and build this site first. */
const assert=require("node:assert/strict")
const { JSDOM }=require("jsdom")
const html=require("node:fs").readFileSync(require("node:path").join(__dirname,"../public/index.html"),"utf8")
const {window}=new JSDOM(html,{runScripts:"outside-only"})
window.eval(window.document.querySelector("script").textContent)
const $=s=>window.document.querySelector(s)
const all=s=>[...window.document.querySelectorAll(s)]
const visible=()=>all("article:not([hidden])")
const search=s=>{const el=$("input");el.value=s;el.dispatchEvent(new window.Event("input"))}
let attempts=0
for(const ex of all(".lab details")){
  ex.open=true
  const [a,b]=ex.querySelectorAll("fieldset")
  for(const x of a.querySelectorAll("button"))for(const y of b.querySelectorAll("button")){
    x.click()
    y.click()
    const output=ex.querySelector("output").textContent
    assert.ok(output.length>12 && !/undefined|NaN/.test(output))
    assert.equal(ex.querySelectorAll('[aria-pressed="true"]').length,2)
    attempts++
  }
}
assert.equal(attempts,23)
for (const word of ['BM25','RRF','MPNet','图智能体','P50','P95','503']){
  search(word)
  assert.ok(visible().some(a=>a.matches(".lab")),word)
}
search("")
for (const b of all("aside button")){
  b.click()
  assert.equal(visible().length,Number(b.querySelector("span").textContent))
}
const fmt=$(".controls select")
fmt.value="评测实验"
fmt.dispatchEvent(new window.Event("change"))
assert.equal(visible().length,0)
$("#empty button").click()
assert.equal(visible().length,all("article").length)
search("SQLite BM25")
assert.ok(visible().some(a=>a.textContent.includes("安装包清单")))
search("")
search("Graph-of-Skills")
assert.equal(visible().length,1)
$(".pager button").click()
assert.equal(all(".slide:not([hidden])").length,1)
window.close()
console.log("OK: 23 control combinations, 7 terms, topic counts, format, empty reset and carousel")
