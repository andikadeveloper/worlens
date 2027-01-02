import { localNumber, say as t } from './locale.ts'

interface Scenario {
  prompt: string
  controls: [[string, number[]], [string, number[]]]
  result: (a: number, b: number) => string
}

interface Decision {
  prompt: string
  choices: [caption: string, supported: boolean, evidence: string][]
}

function scenario(key: string): Scenario | Decision | undefined {
  if (key === 'ww1.armistice')
    return {
      prompt: t(
        'Choose a museum caption for 11 November 1918.',
        'Pilih keterangan untuk pameran museum tentang 11 November 1918.',
      ),
      choices: [
        [
          t('All fronts fell silent', 'Semua medan perang senyap'),
          false,
          t(
            'Fighting continued in northern Russia. Name the front where the ceasefire took effect.',
            'Pertempuran berlanjut di Rusia utara. Sebutkan medan tempat gencatan senjata berlaku.',
          ),
        ],
        [
          t('Fighting stopped on the Western Front', 'Pertempuran berhenti di Front Barat'),
          true,
          t(
            'The armistice of 11 November 1918 dates the halt on that front, not when families could return safely.',
            'Gencatan senjata 11 November 1918 menandai berhentinya pertempuran di sana, bukan kapan keluarga bisa pulang dengan aman.',
          ),
        ],
        [
          t('Peace terms signed at Versailles', 'Syarat perdamaian ditandatangani di Versailles'),
          false,
          t(
            'The treaty was signed on 28 June 1919. The armistice came first.',
            'Perjanjian itu ditandatangani pada 28 Juni 1919, setelah gencatan senjata.',
          ),
        ],
      ],
    }
  if (key === 'cold-war.airlift')
    return {
      prompt: t(
        'Your map shows the blockade of western Berlin in 1948. How do you show that supplies could still get through?',
        'Petamu menggambarkan blokade Berlin bagian barat pada 1948. Bagaimana kamu menunjukkan bahwa pasokan masih bisa masuk?',
      ),
      choices: [
        [
          t('Mark the air corridors as open', 'Tandai koridor udara tetap terbuka'),
          true,
          t(
            'Earlier agreements kept those corridors open. Flights could bypass the blockade without reopening roads.',
            'Berkat kesepakatan sebelumnya, koridor itu tetap terbuka. Pesawat bisa mengirim pasokan tanpa membuka kembali jalan darat.',
          ),
        ],
        [
          t('Mark the rail line as open', 'Tandai jalur kereta tetap terbuka'),
          false,
          t(
            'Soviet forces blocked rail access in June 1948. A track on a map does not prove a train could pass.',
            'Pasukan Soviet memblokir jalur kereta pada Juni 1948. Adanya rel di peta tidak membuktikan kereta bisa lewat.',
          ),
        ],
        [
          t('Mark every route as closed', 'Tandai semua jalur ditutup'),
          false,
          t(
            'British and American planes carried food and fuel during the blockade. Which route would explain that?',
            'Pesawat Inggris dan AS membawa makanan dan bahan bakar selama blokade. Jalur mana yang memungkinkan itu?',
          ),
        ],
      ],
    }
  if (key === 'decolonization.proclamation')
    return {
      prompt: t(
        'When did a village hear about the proclamation? Choose a date or seek more evidence.',
        'Kapan kabar proklamasi tiba di desa? Pilih tanggal atau cari bukti lain.',
      ),
      choices: [
        [
          t('17 August 1945', '17 Agustus 1945'),
          false,
          t(
            'This dates the reading in Jakarta. It does not show how quickly the news reached the village.',
            'Ini tanggal pembacaan proklamasi di Jakarta. Belum tentu kabarnya sampai di desa pada hari yang sama.',
          ),
        ],
        [
          t('27 December 1949', '27 Desember 1949'),
          false,
          t(
            'This dates the Dutch transfer of sovereignty, not the arrival of news about the proclamation.',
            'Ini tanggal penyerahan kedaulatan oleh Belanda, bukan saat kabar proklamasi tiba.',
          ),
        ],
        [
          t('Look for local testimony', 'Cari kesaksian warga setempat'),
          true,
          t(
            'News could take weeks to arrive. Compare accounts from several residents.',
            'Kabar bisa tiba beberapa minggu kemudian. Bandingkan kesaksian beberapa warga.',
          ),
        ],
      ],
    }
  if (key === 'china.coal')
    return {
      prompt: t(
        'Suppose China imported 100 tonnes of coal last month, 40 from Indonesia. Can Indonesia ship more this month but lose market share?',
        'Misalkan Tiongkok mengimpor 100 ton batu bara bulan lalu, 40 ton dari Indonesia. Bisakah kiriman Indonesia bertambah bulan ini tetapi pangsanya turun?',
      ),
      controls: [
        [t('Indonesia (tonnes)', 'Indonesia (ton)'), [40, 50]],
        [t('Other suppliers (tonnes)', 'Pemasok lain (ton)'), [60, 75, 100]],
      ],
      result(sales, other) {
        const total = sales + other
        const share = (100 * sales) / total
        const trend =
          share < 40
            ? t('fell', 'turun')
            : share > 40
              ? t('rose', 'naik')
              : t('held steady', 'tetap')
        return (
          `${sales} / ${total} = ${localNumber(share)}%. ` +
          t(
            `Indonesia’s share of China’s imports ${trend}. This tells us nothing about sales to other buyers.`,
            `Pangsa Indonesia dalam impor Tiongkok ${trend}. Angka ini tidak menunjukkan penjualan ke pembeli lain.`,
          )
        )
      },
    }
  if (key === 'eu.votes')
    return {
      prompt: t(
        'Build a coalition for a Council vote. Aim for 55% of countries and 65% of the population. This test does not apply to votes requiring unanimity.',
        'Bentuk koalisi di Dewan Uni Eropa. Capai 55% negara dan 65% penduduk. Syarat ini tidak berlaku jika keputusan harus bulat.',
      ),
      controls: [
        [t('Supporting countries', 'Negara pendukung'), [14, 15, 16]],
        [t('Population represented (%)', 'Penduduk yang diwakili (%)'), [64, 65, 68]],
      ],
      result(countries, population) {
        const share = (100 * countries) / 27
        const verdict =
          share < 55
            ? population < 65
              ? t('Both short', 'Keduanya kurang')
              : t('Too few countries', 'Jumlah negara kurang')
            : population < 65
              ? t('Population share too low', 'Pangsa penduduk kurang')
              : t('Both thresholds met', 'Kedua syarat terpenuhi')
        return `${countries} / 27 = ${localNumber(share)}% · ${t('Population', 'Penduduk')}: ${population}%. ${verdict}.`
      },
    }
  if (key === 'oil.stocks')
    return {
      prompt: t(
        'A refinery is short 10 barrels a day. Release as much as possible from a stock of 60 barrels until the next delivery. Can you cover the gap?',
        'Kilang kekurangan 10 barel per hari. Gunakan sebanyak mungkin dari stok 60 barel sampai kiriman berikutnya tiba. Apakah kekurangan bisa tertutup?',
      ),
      controls: [
        [t('Delay (days)', 'Keterlambatan (hari)'), [3, 6, 9]],
        [t('Daily limit (barrels)', 'Batas harian (barel)'), [10, 5]],
      ],
      result(days, limit) {
        const used = Math.min(60, days * limit)
        const gap = days * 10 - used
        return (
          t(
            `${used} barrels released. ${60 - used} barrels left. Shortfall: ${gap} barrels.`,
            `Stok terpakai ${used} barel. Sisa ${60 - used} barel. Kekurangan: ${gap} barel.`,
          ) +
          (limit < 10
            ? t(
                ' The daily limit leaves a gap even with oil in storage.',
                ' Batas harian membuat pasokan kurang meski stok masih ada.',
              )
            : gap
              ? t(' Stocks run out after six days.', ' Stok habis setelah enam hari.')
              : used === 60
                ? t(
                    ' No buffer remains for another delay.',
                    ' Tidak ada stok tersisa jika kiriman terlambat lagi.',
                  )
                : t(
                    ' The rest could cover another three days.',
                    ' Sisanya cukup untuk tiga hari lagi.',
                  ))
        )
      },
    }
}

export function mountScenario(
  sources: HTMLElement,
  key: string,
  selections: Map<string, number[]>,
) {
  const lab = scenario(key)
  if (!lab) return
  const panel = document.createElement('section')
  panel.dataset.scenario = ''
  const output = document.createElement('output')
  const values =
    selections.get(key) ?? ('choices' in lab ? [] : lab.controls.map(([, options]) => options[0]))
  function buttons(
    group: HTMLElement,
    slot: number,
    options: [value: number, label: string][],
    result: () => string,
  ) {
    for (const [value, label] of options) {
      const button = document.createElement('button')
      button.textContent = label
      button.setAttribute('aria-pressed', String(values[slot] === value))
      button.onclick = () => {
        values[slot] = value
        selections.set(key, values)
        for (const item of group.querySelectorAll('button'))
          item.setAttribute('aria-pressed', String(item === button))
        output.textContent = result()
      }
      group.append(button)
    }
  }
  if ('choices' in lab) {
    panel.innerHTML = `<span class="courseKicker">${t('Weigh the evidence', 'Timbang bukti')}</span><fieldset><legend></legend></fieldset>`
    panel.querySelector('legend')!.textContent = lab.prompt
    const result = () => {
      if (!values.length) return ''
      const [, supported, evidence] = lab.choices[values[0]]
      const verdict = supported ? t('Supported', 'Sesuai bukti') : t('Reconsider', 'Tinjau lagi')
      return `${verdict} · ${evidence}`
    }
    buttons(
      panel.querySelector('fieldset')!,
      0,
      lab.choices.map(([label], i) => [i, label]),
      result,
    )
    output.textContent = result()
  } else {
    panel.innerHTML = `<span class="courseKicker">${t('Hypothetical · Not a forecast', 'Hipotetis · Bukan prakiraan')}</span><p></p>`
    panel.querySelector('p')!.textContent = lab.prompt
    const result = () => lab.result(values[0], values[1])
    lab.controls.forEach(([label, options], i) => {
      const group = document.createElement('div')
      group.className = 'courseActions'
      group.setAttribute('role', 'group')
      group.setAttribute('aria-label', label)
      const name = document.createElement('b')
      name.textContent = label
      group.append(name)
      buttons(
        group,
        i,
        options.map((n) => [n, String(n)]),
        result,
      )
      panel.append(group)
    })
    output.textContent = result()
  }
  panel.append(output)
  sources.before(panel)
}
