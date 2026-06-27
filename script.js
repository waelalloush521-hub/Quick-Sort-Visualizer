// Quick Sort Visualizer - Vanilla JS
// Features implemented:
// - Record steps (pivot, compare, swap, mark sorted)
// - Play steps with adjustable speed, Pause/Resume/Reset
// - Show input array and final result in Arabic with emojis
// - Clear log on Start/Reset

const dom = {
  arrayContainer: document.getElementById('arrayContainer'),
  stepsPanel: document.getElementById('steps'),
  startBtn: document.getElementById('start'),
  pauseBtn: document.getElementById('pause'),
  resumeBtn: document.getElementById('resume'),
  resetBtn: document.getElementById('reset'),
  generateBtn: document.getElementById('generate'),
  setArrayBtn: document.getElementById('setArray'),
  customInput: document.getElementById('customInput'),
  randSize: document.getElementById('randSize'),
  speed: document.getElementById('speed'),
  speedLabel: document.getElementById('speedLabel'),
  algoTime: document.getElementById('algoTime'),
  vizTime: document.getElementById('vizTime'),
  inputDisplay: document.getElementById('inputDisplay'),
  resultDisplay: document.getElementById('resultDisplay')
};

let array = [];
let initialArray = [];
let steps = [];
let playing = false;
let paused = false;
let stepIndex = 0;
let timer = null;
let vizStart = 0;

function renderArray(arr, highlight = {}){
  dom.arrayContainer.innerHTML = '';
  if(!arr || arr.length===0) return;
  const max = Math.max(...arr, 1);
  arr.forEach((v,i)=>{
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.height = `${(v/max)*100}%`;
    bar.style.flex = '1';
    bar.dataset.index = i;
    if(highlight.pivot === i) bar.classList.add('pivot');
    if(highlight.swap && highlight.swap.includes(i)) bar.classList.add('swap');
    if(highlight.sorted && highlight.sorted.includes(i)) bar.classList.add('sorted');
    const lbl = document.createElement('div'); lbl.className = 'val'; lbl.textContent = v;
    bar.appendChild(lbl);
    dom.arrayContainer.appendChild(bar);
  });
}

function logStep(text){
  const el = document.createElement('div');
  el.className = 'step';
  el.textContent = text;
  dom.stepsPanel.prepend(el);
}

// QuickSort that records steps
function quickSortRecorded(arr){
  steps = [];
  const a = arr.slice();
  const start = performance.now();
  (function qs(l,r){
    if(l>=r){
      if(l===r) steps.push({type:'mark', i:l, arr:a.slice()});
      return;
    }
    const pivotIndex = Math.floor((l+r)/2);
    const pivotVal = a[pivotIndex];
    steps.push({type:'pivot', index:pivotIndex, val:pivotVal, l, r, arr:a.slice()});
    // move pivot to end
    swap(a,pivotIndex,r); steps.push({type:'swap', i:pivotIndex, j:r, arr:a.slice(), l, r});
    let store = l;
    for(let k=l;k<r;k++){
      steps.push({type:'compare', i:k, j:r, aVal:a[k], pivotVal, arr:a.slice(), l, r});
      if(a[k] < pivotVal){
        swap(a,k,store);
        steps.push({type:'swap', i:k, j:store, arr:a.slice(), l, r});
        store++;
      }
    }
    swap(a,store,r); steps.push({type:'swap', i:store, j:r, arr:a.slice(), l, r});
    // mark pivot final
    steps.push({type:'mark', i:store, arr:a.slice(), l, r});
    qs(l,store-1);
    qs(store+1,r);
  })(0,a.length-1);
  const end = performance.now();
  return {steps, algoTime: end-start};
}

function swap(a,i,j){ const t=a[i]; a[i]=a[j]; a[j]=t; }

function findSortedIndicesUpTo(idx){
  const sorted = new Set();
  for(let i=0;i<=idx;i++){
    if(steps[i] && steps[i].type==='mark') sorted.add(steps[i].i);
  }
  return Array.from(sorted);
}

function playSteps(){
  if(stepIndex>=steps.length){
    playing=false;
    clearInterval(timer);
    dom.vizTime.textContent = (performance.now()-vizStart).toFixed(2);
    const finalArr = (steps.length>0 && steps[steps.length-1].arr) ? steps[steps.length-1].arr : array.slice();
    dom.resultDisplay.textContent = `📤 المصفوفة بعد الترتيب (النتيجة النهائية): [ ${finalArr.join(', ')} ]`;
    return;
  }
  const s = steps[stepIndex];
  if(!s){ stepIndex++; return; }
  if(s.type==='pivot'){
    renderArray(s.arr, {pivot: s.index});
    logStep(`📌 تم اختيار المحور في الموضع ${s.index} (القيمة ${s.val}) للنطاق [${s.l},${s.r}]`);
  } else if(s.type==='compare'){
    renderArray(s.arr, {pivot: s.j, swap:[s.i], sorted:[]});
    logStep(`🔍 مقارنة الموضع ${s.i} (القيمة ${s.aVal}) مع المحور (القيمة ${s.pivotVal})`);
  } else if(s.type==='swap'){
    renderArray(s.arr, {swap:[s.i,s.j], pivot: s.j});
    logStep(`🔄 تبادل الموضع ${s.i} مع الموضع ${s.j}`);
  } else if(s.type==='mark'){
    const sorted = findSortedIndicesUpTo(stepIndex);
    renderArray(s.arr, {sorted, pivot: s.i});
    logStep(`✅ الموضع ${s.i} تم ترتيبه نهائياً`);
  }
  stepIndex++;
}

function startVisualization(){
  if(playing) return;
  // Clear previous steps and result
  dom.stepsPanel.innerHTML = '';
  dom.resultDisplay.textContent = '';
  const res = quickSortRecorded(array);
  steps = res.steps;
  dom.algoTime.textContent = res.algoTime.toFixed(2);
  stepIndex = 0; playing = true; paused = false;
  vizStart = performance.now();
  const interval = Number(dom.speed.value) || 200;
  timer = setInterval(()=>{ if(paused) return; playSteps(); }, interval);
}

function pauseVisualization(){ paused = true; }
function resumeVisualization(){ if(!playing) return; paused = false; }
function resetVisualization(){
  playing=false; paused=false; clearInterval(timer); stepIndex=0;
  dom.stepsPanel.innerHTML = '';
  dom.resultDisplay.textContent = '';
  renderArray(initialArray);
  array = initialArray.slice();
  dom.algoTime.textContent = '-'; dom.vizTime.textContent = '-';
}

// UI bindings

dom.generateBtn.addEventListener('click', ()=>{
  const n = parseInt(dom.randSize.value) || 20;
  array = Array.from({length:n}, ()=>Math.floor(Math.random()*100)+1);
  initialArray = array.slice();
  renderArray(array);
  dom.inputDisplay.textContent = `📥 المصفوفة التي أدخلتها: [ ${initialArray.join(', ')} ]`;
  dom.resultDisplay.textContent = '';
});

dom.setArrayBtn.addEventListener('click', ()=>{
  const s = dom.customInput.value.trim();
  if(!s) return;
  const parts = s.split(',').map(x=>Number(x.trim())).filter(x=>!Number.isNaN(x));
  if(parts.length===0) return;
  array = parts.slice(); initialArray = array.slice(); renderArray(array);
  dom.inputDisplay.textContent = `📥 المصفوفة التي أدخلتها: [ ${initialArray.join(', ')} ]`;
  dom.resultDisplay.textContent = '';
});

dom.startBtn.addEventListener('click', ()=>{ if(array.length===0) dom.generateBtn.click(); startVisualization(); });
dom.pauseBtn.addEventListener('click', ()=>{ pauseVisualization(); });
dom.resumeBtn.addEventListener('click', ()=>{ resumeVisualization(); });
dom.resetBtn.addEventListener('click', ()=>{ resetVisualization(); });

dom.speed.addEventListener('input', ()=>{
  dom.speedLabel.textContent = dom.speed.value;
  if(timer){ clearInterval(timer); timer = setInterval(()=>{ if(paused) return; playSteps(); }, Number(dom.speed.value)); }
});

// initial setup
array = Array.from({length:20}, ()=>Math.floor(Math.random()*100)+1);
initialArray = array.slice();
renderArray(array);
dom.inputDisplay.textContent = `📥 المصفوفة التي أدخلتها: [ ${initialArray.join(', ')} ]`;
