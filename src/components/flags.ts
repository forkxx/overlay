/** Bandeiras dos países (flag-icons, MIT), em public/icons/flags/<código>.svg. */

const CODES = 'ad ae af ag ai al am ao aq ar as at au aw ax az ba bb bd be bf bg bh bi bj bl bm bn bo bq br bs bt bv bw by bz ca cc cd cf cg ch ci ck cl cm cn co cp cr cu cv cw cx cy cz de dg dj dk dm do dz ec ee eg eh er es et eu fi fj fk fm fo fr ga gb-eng gb-sct gb-wls gb gd ge gf gg gh gi gl gm gn gp gq gr gs gt gu gw gy hk hm hn hr ht hu ic id ie il im in io iq ir is it je jm jo jp ke kg kh ki km kn kp kr kw ky kz la lb lc li lk lr ls lt lu lv ly ma mc md me mf mg mh mk ml mm mn mo mp mq mr ms mt mu mv mw mx my mz na nc ne nf ng ni nl no np nr nu nz om pa pc pe pf pg ph pk pl pm pn pr ps pt pw py qa re ro rs ru rw sa sb sc sd se sg sh si sj sk sl sm sn so sr ss st sv sx sy sz tc td tf tg th tj tk tl tm tn to tr tt tv tw tz ua ug um un us uy uz va vc ve vg vi vn vu wf ws xk ye yt za zm zw'.split(' ')

const SPECIAL: Record<string, string> = {
  'gb-eng': 'Inglaterra',
  'gb-sct': 'Escócia',
  'gb-wls': 'País de Gales',
  eu: 'União Europeia',
  un: 'Nações Unidas',
}

/** Países mais comuns no Warcraft III primeiro. */
const POPULAR = ['br', 'cn', 'kr', 'ru', 'ua', 'nl', 'de', 'fr', 'pl', 'se', 'us', 'ar', 'cl', 'pt', 'es', 'tw', 'by', 'kz']

let names: Intl.DisplayNames | null = null
export function countryName(code: string): string {
  if (SPECIAL[code]) return SPECIAL[code]
  try {
    names ??= new Intl.DisplayNames(['pt-BR'], { type: 'region' })
    return names.of(code.toUpperCase()) ?? code.toUpperCase()
  } catch {
    return code.toUpperCase()
  }
}

export const flagUrl = (code: string) =>
  CODES.includes(code) ? `${import.meta.env.BASE_URL}icons/flags/${code}.svg` : null

let sorted: { code: string; name: string }[] | null = null
/** Populares primeiro, depois o resto em ordem alfabética. */
export function countries() {
  if (sorted) return sorted
  const rest = CODES.filter((c) => !POPULAR.includes(c))
    .map((code) => ({ code, name: countryName(code) }))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
  sorted = [...POPULAR.map((code) => ({ code, name: countryName(code) })), ...rest]
  return sorted
}

export const POPULAR_COUNT = POPULAR.length
