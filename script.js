const $id = id => document.getElementById(id);
const today = new Date();
const dateKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const addDays = (date, n) => { const d=new Date(date); d.setDate(d.getDate()+n); return d; };
let members = [], attendance = JSON.parse(localStorage.getItem('ironbox-attendance') || '{}');
let chart;
const savedMembers = localStorage.getItem('ironbox-members');

function showToast(message){ $('#toast').text(message).addClass('show'); setTimeout(()=>$('#toast').removeClass('show'),2200); }
function save(){ localStorage.setItem('ironbox-members',JSON.stringify(members)); localStorage.setItem('ironbox-attendance',JSON.stringify(attendance)); }
function escapeHTML(value){ return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function daysLeft(date){ return Math.ceil((new Date(date+'T00:00:00')-new Date(dateKey(today)+'T00:00:00'))/86400000); }
function activeMembers(){ return members.filter(m=>daysLeft(m.end)>=0); }

async function loadMembers(){
  if(savedMembers){ members=JSON.parse(savedMembers); $id('api-status').textContent='저장된 회원 데이터를 불러왔습니다.'; }
  else {
    try {
      const response=await fetch('./data/members.json');
      if(!response.ok) throw new Error('데이터 요청 실패');
      members=await response.json();
      save();
      $id('api-status').textContent='JSON 파일에서 회원 데이터를 성공적으로 불러왔습니다.';
    } catch(error) {
      members=[]; $id('api-status').textContent='데이터를 불러오지 못했습니다. GitHub Pages 또는 로컬 서버에서 실행해주세요.';
    }
  }
  renderAll();
}

function renderAll(){ renderDashboard(); renderMembers(); renderAttendance(); renderExpiry(); }
function renderDashboard(){
  const present=(attendance[dateKey(today)]||[]);
  const expiring=members.filter(m=>daysLeft(m.end)>=0&&daysLeft(m.end)<=7);
  $id('total-members').textContent=members.length;
  $id('today-count').textContent=present.length;
  $id('expiry-count').textContent=expiring.length;
  $id('attendance-rate').textContent=(members.length?Math.round(present.length/members.length*100):0)+'%';
  const recent=[...members].slice(-4).reverse();
  $('#recent-members').html(recent.length?recent.map(m=>`<div class="recent-item"><div class="recent-left"><span class="avatar">${escapeHTML(m.name[0])}</span><div><b>${escapeHTML(m.name)}</b><small>${escapeHTML(m.phone)}</small></div></div><small>${m.start}</small></div>`).join(''):'<p class="empty">등록된 회원이 없습니다.</p>');
  const labels=Array.from({length:7},(_,i)=>dateKey(addDays(today,i-6)).slice(5));
  const values=Array.from({length:7},(_,i)=>(attendance[dateKey(addDays(today,i-6))]||[]).length);
  if(chart) chart.destroy();
  chart=new Chart($id('attendance-chart'),{type:'bar',data:{labels,datasets:[{label:'출석 인원',data:values,backgroundColor:'#f36b35',borderRadius:6,maxBarThickness:28}]},options:{responsive:true,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,ticks:{precision:0},grid:{color:'#edf0f4'}},x:{grid:{display:false}}}}});
}
function renderMembers(){
  const q=$id('member-search').value.trim().toLowerCase();
  const sort=$id('sort-members').value;
  let list=members.filter(m=>m.name.toLowerCase().includes(q)||m.phone.includes(q));
  if(sort==='name') list.sort((a,b)=>a.name.localeCompare(b.name,'ko'));
  else if(sort==='expiry') list.sort((a,b)=>a.end.localeCompare(b.end));
  else list.sort((a,b)=>b.start.localeCompare(a.start));
  $('#member-table').html(list.map(m=>`<tr><td>${escapeHTML(m.name)}</td><td>${escapeHTML(m.phone)}</td><td>${m.start}</td><td>${m.end}</td><td><span class="status ${daysLeft(m.end)<0?'absent':''}">${daysLeft(m.end)<0?'만료':'이용 가능'}</span></td><td><button class="small-btn edit-member" data-id="${m.id}">수정</button><button class="small-btn danger delete-member" data-id="${m.id}">삭제</button></td></tr>`).join(''));
  $id('member-empty').classList.toggle('hidden',list.length!==0);
}
function renderAttendance(){
  const date=$id('attendance-date').value||dateKey(today), present=attendance[date]||[];
  $id('att-total').textContent=members.length;$id('att-present').textContent=present.length;$id('att-absent').textContent=members.length-present.length;
  $('#attendance-table').html(members.map(m=>{const yes=present.includes(m.id);return `<tr><td>${escapeHTML(m.name)}</td><td>${escapeHTML(m.phone)}</td><td>${m.end}</td><td><span class="status ${yes?'':'absent'}">${yes?'출석 완료':'미출석'}</span></td><td><button class="small-btn toggle-attendance" data-id="${m.id}" data-date="${date}">${yes?'출석 취소':'출석 처리'}</button></td></tr>`}).join(''));
}
function renderExpiry(){
  const list=members.filter(m=>daysLeft(m.end)>=0&&daysLeft(m.end)<=7).sort((a,b)=>a.end.localeCompare(b.end));
  $('#expiry-table').html(list.map(m=>`<tr><td>${escapeHTML(m.name)}</td><td>${escapeHTML(m.phone)}</td><td>${m.end}</td><td><span class="status absent">${daysLeft(m.end)}일 남음</span></td></tr>`).join(''));
  $id('expiry-empty').classList.toggle('hidden',list.length!==0);
}
function openModal(member){
  $id('member-form').reset();$id('form-message').textContent='';
  $id('member-id').value=member?.id||'';
  $id('modal-title').textContent=member?'회원 정보 수정':'신규 회원 등록';
  $id('member-name').value=member?.name||'';
  $id('member-phone').value=member?.phone||'';
  $id('member-start').value=member?.start||dateKey(today);
  $id('member-end').value=member?.end||dateKey(addDays(today,90));
  $id('member-memo').value=member?.memo||'';
  $('#member-modal').removeClass('hidden'); $('#member-name').trigger('focus');
}
function closeModal(){ $('#member-modal').addClass('hidden'); }
function switchTab(tab){
  $('.tab-panel').removeClass('active');$('#'+tab).addClass('active');
  $('.nav-item').removeClass('active');$(`.nav-item[data-tab="${tab}"]`).addClass('active');
  const titles={dashboard:'대시보드',members:'회원 관리',attendance:'출석 관리',expiry:'만료 예정'};
  $id('page-title').textContent=titles[tab];
  if(tab==='dashboard') renderDashboard();
}
$(function(){
  $id('today-label').textContent=today.toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric',weekday:'short'});
  $id('attendance-date').value=dateKey(today);
  loadMembers();
  $('.nav-item').on('click',function(){switchTab($(this).data('tab'));});
  $('[data-go]').on('click',function(){switchTab($(this).data('go'));});
  $('#quick-add,#add-member').on('click',()=>openModal());
  $('#close-modal,#cancel-modal').on('click',closeModal);
  $('#member-modal').on('click',function(e){if(e.target===this)closeModal();});
  $('#member-search').on('input',renderMembers);
  $('#sort-members').on('change',renderMembers);
  $('#attendance-date').on('change',renderAttendance);
  $('#member-form').on('submit',function(e){
    e.preventDefault();
    const id=$id('member-id').value, name=$id('member-name').value.trim(),phone=$id('member-phone').value.trim(),start=$id('member-start').value,end=$id('member-end').value;
    if(!name||!phone||!start||!end){$id('form-message').textContent='모든 필수 항목을 입력해주세요.';return;}
    if(end<start){$id('form-message').textContent='만료일은 등록일보다 빠를 수 없습니다.';return;}
    const data={id:id||'m'+Date.now(),name,phone,start,end,memo:$id('member-memo').value.trim()};
    if(id) members=members.map(m=>m.id===id?data:m); else members.push(data);
    save();renderAll();closeModal();showToast(id?'회원 정보가 수정되었습니다.':'회원이 등록되었습니다.');
  });
  $('#member-table').on('click','.edit-member',function(){const m=members.find(x=>x.id===$(this).data('id'));openModal(m);});
  $('#member-table').on('click','.delete-member',function(){
    const id=$(this).data('id');const m=members.find(x=>x.id===id);
    if(confirm(`${m.name} 회원을 삭제할까요?`)){members=members.filter(x=>x.id!==id);Object.keys(attendance).forEach(d=>attendance[d]=attendance[d].filter(x=>x!==id));save();renderAll();showToast('회원이 삭제되었습니다.');}
  });
  $('#attendance-table').on('click','.toggle-attendance',function(){
    const id=$(this).data('id'),date=$(this).data('date');attendance[date]=attendance[date]||[];
    attendance[date]=attendance[date].includes(id)?attendance[date].filter(x=>x!==id):[...attendance[date],id];
    save();renderAll();showToast('출석 정보가 변경되었습니다.');
  });
  // jQuery 확장: 검색창 포커스 시 부드러운 강조 효과
  $('#member-search').on('focus',function(){$(this).stop().animate({paddingLeft:'18px'},180);}).on('blur',function(){$(this).stop().animate({paddingLeft:'12px'},180);});
  // 탭 전환 시 jQuery 체이닝 효과
  $('.nav-item').on('click',function(){$('.main').stop().css('opacity',.72).animate({opacity:1},220);});
});