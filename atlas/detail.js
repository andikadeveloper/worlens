// Assemble once, after the reader and its optional lessons have rendered.
// Move existing controls: the square PNG button has its own click handler.
function organizeReader() {
  reader.insertAdjacentHTML(
    'afterbegin',
    `<nav class="toolkit" aria-label="My atlas">
      <button id="watch" class="pill"></button>
      <details id="viewActions"><summary>${say('More actions', 'Tindakan lainnya')}</summary>
        <div class="btns"><button id="shareview" class="plain">Share</button>${commonYears().length > 1 ? '<button id="interval" class="plain">Compare years</button>' : ''}</div>
      </details>
    </nav>`,
  )
  refreshTools()
  const more = $('#viewActions')
  const compare = reader.querySelector('#compare')
  if (compare) more.before(compare)
  else if (!a && canPair()) {
    more.insertAdjacentHTML('beforebegin', '<button id="compare" class="solid">Compare +</button>')
    $('#compare').onclick = startComparison
  }

  const save = reader.querySelector('#save')
  const notes = reader.querySelector('#notes')
  let heading = save.closest('.split')
  if (!heading) {
    // The oil overview originally keeps its credits below the entire ranking.
    const title = reader.querySelector(':scope > .kicker')
    heading = document.createElement('div')
    heading.className = 'split'
    title.before(heading)
    heading.append(title)
    notes.classList.remove('full')
    notes.textContent = 'Sources & notes'
  }
  heading.append(notes)
  save.textContent = say('Save view code', 'Simpan kode tampilan')
  $('#shareview').after(save, $('#restore'))
  more.querySelector('.btns').append(...reader.querySelectorAll('#factCard, #classFact'))
  for (const row of reader.querySelectorAll('.btns:empty')) row.remove()

  // Place the next step after the observation and its evidence. Oil renders
  // its chart inside a section; other topics use a separate trend and definition.
  const links = reader.querySelectorAll(
    '#model, #perPerson, #passages, #hormuz, #trade, #continueTrip',
  )
  if (!links.length) return
  const next = document.createElement('div')
  next.className = 'btns readerSteps'
  next.append(...links)
  if (profile) $('#background').after(next)
  else reader.querySelector('#profile, #list').before(next)
}

// A world view has no first country yet. Reuse the searchable pair picker
// (including its eligibility filter), then hand off to normal country Compare.
function startComparison(event) {
  event.stopPropagation()
  dialog('pair', say('Choose the first country', 'Pilih negara pertama'))
  function pickFirst(e) {
    const row = e.target.closest('[data-id]')
    if (!row || dialogMode !== 'pair' || a) return
    e.stopPropagation()
    content.removeEventListener('click', pickFirst)
    choose(byID.get(row.dataset.id), 'compare')
    actions.compare()
  }
  content.addEventListener('click', pickFirst)
  modal.addEventListener('close', () => content.removeEventListener('click', pickFirst), {
    once: true,
  })
}
