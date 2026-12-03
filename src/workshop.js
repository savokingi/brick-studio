const ornaments=[
  ['dining',/столик|(?:^|\s)стол(?:ы|ов|а)?(?=\s|$)|посадочн/,'столики'],
  ['books',/стеллаж|пол(?:к[ауеия]|ок)|книжн.*шкаф/,'стеллажи'],
  ['pastry',/витрин.*выпеч|хлебн.*витрин|пирожн/,'витрина с выпечкой'],
  ['bookDisplay',/книжн.*витрин/,'книжная витрина'],
  ['checkout',/касс|прилав/,'касса и прилавок'],
  ['coffeeBar',/кофемаш|кофейн.*бар/,'бар с кофемашиной'],
  ['prepIsland',/остров|столешниц/,'рабочий остров'],
  ['sharedTable',/обеденн.*стол|общ.*стол/,'обеденный стол'],
  ['hearth',/камин|очаг/,'камин'],
  ['bed',/кроват/,'кровать'],
  ['bath',/туалет|сануз|ванн/,'санузел'],
  ['desk',/письменн|рабоч.*стол|компьютер/,'рабочий стол'],
  ['readingNook',/уголок.*чтен/,'уголок для чтения'],
  ['armchair',/кресл|стул|стуль/,'кресла'],
  ['floorLamp',/торшер|светильник/,'торшеры'],
  ['lounge',/диван|гостин|ков[её]р/,'диван и журнальный стол'],
  ['wardrobe',/шкаф|комод/,'шкаф'],
  ['hotKitchen',/печ[ьи]|духовк|плит[ауеы]/,'печь и мойка'],
  ['wash',/мойк|раковин/,'мойка'],
  ['plantPot',/цветок|цветы|растен|горш/,'растение в горшке']
]

const shades=[
  ['darkRed',/бордов|темно[- ]красн/],['lightBlue',/голуб/],['sandGreen',/песочно[- ]зелен/],
  ['darkTan',/темно[- ]песочн/],['orange',/оранж/],['white',/бел[ыоуае]/],['black',/черн/],
  ['dark',/графит|темно[- ]сер/],['gray',/сер[аоуые]/],['red',/красн/],['blue',/син[июеь]|индиго/],
  ['teal',/бирюз/],['green',/зелен/],['brown',/коричн|деревян/],['tan',/беж|песочн/],
  ['yellow',/желт/],['pink',/розов/],['olive',/олив/]
]
const direction=words=>/лев/.test(words)?'left':/прав/.test(words)?'right':/центр|посеред/.test(words)?'center':undefined
const location=words=>/задн.{0,12}окн/.test(words)?'rearWindow':/задн|назад|вглубь|дальн/.test(words)?'back':
  direction(words)??(/окн|витрин|передн|вход|фасад|вперед/.test(words)?'front':undefined)
const editVerbs='добав|постав|убер|удал|покрас|перекрас|перенес|перестав|перемест|замен|сдела|измени|смен|помен|остав|обнов|обстав|освобод'
const countOf=words=>{
  const specific=words.replace(/\d+\s*[-–]?\s*(?:й|ом|ый|ой)?\s*(?:этаж|дом)\S*|дом[ае]?\s*№?\s*\d+/g,'')
  return Number(specific.match(/(?:^|\s)(\d+)(?=\s|$)/)?.[1])||
    ([['один',1],['одну',1],['два',2],['две',2],['три',3],['четыре',4],['пять',5],['шесть',6]].find(([word])=>
      specific.split(/\s+/).includes(word))?.[1]??1)
}

export function selectedFixtureCommand(message,object) {
  const text=message.toLowerCase().replaceAll('ё','е').trim().replace(/[.!?]+$/,'')
  if(/[.;]|\sи\s+(?:добав|перенес|покрас|убер)|крыш|фасад|лестниц|покрыти/.test(text)) return
  const item=[...ornaments.slice(1),ornaments[0]].find(([,match])=>match.test(text))
  const color=shades.find(([,match])=>match.test(text))?.[0]
  if(/замен|поменяй.*на/.test(text)&&item) return {action:'replace',key:item[0]}
  if(item&&item[0]!==object.key) return
  if(/перенес|перестав|перемест|сдвин|подвин|передвин|пододвин/.test(text)) return {action:'move',location:location(text)}
  if(/убер|удал/.test(text)) return {action:'remove'}
  if(color) return {action:'recolor',color}
}

export function workshopCommands(message,selected) {
  const normalized=message.toLowerCase().replaceAll('ё','е').replace(/[!?]+/g,'.').replace(/[«»“”]/g,'')
  const chunks=normalized.split(new RegExp(`[.;]+|[,\\s]+(?:а\\s+также|затем|потом|и)\\s+(?=${editVerbs})|,\\s*(?=${editVerbs})`))
    .map(text=>text.trim()).filter(Boolean)
  const operations=[]
  for(const words of chunks) {
    const floorNumber=words.match(/(\d+)\s*[-–]?\s*(?:й|ом|ый|ой|м)?\s*этаж/)?.[1]??
      ([['перв',1],['втор',2],['трет',3],['четверт',4],['пят',5]].find(([stem])=>
        new RegExp(stem+'[а-я]*\\s+этаж').test(words))?.[1])
    const houseNumber=words.match(/(?:дом[ае]?\s*№?\s*(\d+)|(\d+)\s*[-–]?[йм]?\s+дом)/)?.slice(1).find(Boolean)
    const scope={floor:floorNumber===undefined?undefined:Number(floorNumber)-1,houseId:houseNumber?'house-'+houseNumber:undefined}
    const color=shades.find(([,match])=>match.test(words))?.[0]
    const remove=/убер|удал|снес|меньше/.test(words)
    const add=/добав|постав|нужн|хочу|больше/.test(words)
    const move=/перенес|перестав|перемест|сдвин/.test(words)
    const place=location(words)
    const item=[...ornaments.slice(1),ornaments[0]].find(([,match])=>match.test(words))
    const outdoor=/участ|двор|улиц|улич|снаружи|наруж|клумб|фонар|фонтан/.test(words)&&!/внутри|этаж/.test(words)
    function push(region,action,extra={}) {operations.push({region,action,words,...scope,...extra})}
    if(/чердак|крыш|кровл|скат|мансард/.test(words)) {
      push('roof',color?'color':'legacy',{color})
    } else if(/лестниц|марш|тетив/.test(words)) {
      push('interior','legacy')
    } else if(/мощен|покрыти|линолеум|паркет|плитк|шип|(^|\s)пол(?:а|у|ом)?(?=\s|,|$)/.test(words)&&
      !/клумб|дорожк.*(?:двор|участ)|тротуар/.test(words)) {
      push('interior','floor',{flooring:/шип|пупырыш/.test(words)?'studs':/смеш/.test(words)?'mixed':'tiled',
        motif:/шахмат|клетк/.test(words)?'checker':/дерев|паркет/.test(words)?'wood':undefined,color})
    } else if(item&&(add||remove||move||color||/остав/.test(words))&&!outdoor) {
      const [fixture,,label]=item
      push('interior',move?'move':remove?'remove':add?'add':color?'recolor':'set',
        {fixture,label,count:countOf(words),location:place,color})
    } else if(/окн/.test(words)&&(add||remove)&&!/панорам|остекл/.test(words)) {
      const face=place==='left'||place==='right'?place:place==='back'||place==='rearWindow'?'back':'front'
      push('facade','windows',{face,delta:(remove?-1:1)*(/все/.test(words)?100:countOf(words))})
    } else if(/фасад|стен[ыуа]|цвет стен|окн|остекл|ставн|аркад|фахверк|витрин/.test(words)&&
      !/стол|стеллаж|полк|хлебн.*витрин|книжн.*витрин|касс|витрин.*выпеч/.test(words)) {
      const facade=/панорам|больш.{0,5}окн|окн.*(?:больш|широк)|больше стекл/.test(words)?'glass':/арк/.test(words)?'arches':
        /фахверк/.test(words)?'timber':/витрин/.test(words)?'shop':/ставн|част.*окн/.test(words)?'bays':undefined
      if(add&&/витрин/.test(words)&&selected==='interior') push('interior','add',
        {fixture:'pastry',label:'витрина',count:countOf(words),location:place,color})
      else if(color) push('facade',/окн|рам|ставн/.test(words)?'frame':'color',{color})
      else if(facade) push('facade','facade',{facade})
      else if(/цвет|палитр/.test(words)) push('facade','legacy')
      else push('facade','unknown')
    } else if(/участ|сад|двор|улиц|улич|снаружи|дерев[оья]|фонар|клумб|скамейк|фонтан|террас/.test(words)&&
      !/кровл|крыш|комнат|внутри|этаж|лестниц/.test(words)) {
      const plot=/фонтан/.test(words)?'fountain':/лавк|скамей/.test(words)?'courtyard':
        /террас|уличн.*стол/.test(words)?'terrace':/фонар/.test(words)?'lights':
          /дерев/.test(words)?'tree':/сад|клумб|цвет/.test(words)?'garden':undefined
      push('site',plot&&remove?'remove':plot&&add?'add':plot?'add':'unknown',{plot,location:place})
    } else if(/вход|двер/.test(words)) {
      push('facade',color?'doorColor':'entry',{color,side:direction(words)})
    } else if(/освобод|пуст[оы]|убер.*(?:всю )?мебел/.test(words)) {
      push('interior','clear')
    } else {
      if(/обстав|пересобер|мебел|наполн|интерьер|планиров|переплан/.test(words)) push('interior','refurnish')
      else if(/палитр|цвет/.test(words)&&selected==='facade') push('facade',color?'color':'legacy',{color})
      else if(selected==='roof'&&/смен|друг/.test(words)) push('roof','legacy')
      else push(selected,'unknown')
    }
  }
  return operations
}
