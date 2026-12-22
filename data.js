// Range, prices and every word on the site. Prices are sample figures in US dollars.
const r4 = n => Math.round(n * 1e4) / 1e4;
const arc = (cx, cz, rx, rz, a0, a1, n = 22) => Array.from({ length: n + 1 }, (_, k) => { const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180; return [r4(cx + rx * Math.cos(a)), r4(cz + rz * Math.sin(a))]; });
// Half-profiles from cap to rim, as a share of the radius. The same curves drive the pictures and the drawing.
const SHAPES = {
  dome: { zh: '圆顶', en: 'Dome', cap: 25.1, mult: 1.08, p: [[.09, .8], ...arc(0, 0, 1, .8, 84, 0)], d: { zh: '光照得均匀，适合餐桌', en: 'Even light. Good over a dining table' } },
  cone: { zh: '锥形', en: 'Cone', cap: 22.2, mult: 1, p: [[.1, .86], [.15, .85], [.985, .03], [1, 0]], d: { zh: '线条利落，适合吧台', en: 'Clean lines. Good along a bar' } },
  bell: { zh: '钟形', en: 'Bell', cap: 14.5, mult: 1.22, p: [[.1, 1.02], [.17, 1], [.22, .93], ...Array.from({ length: 16 }, (_, i) => { const k = i + 1; return [r4(.22 + .78 * (k / 16) ** 2.3), r4(.93 - .93 * (k / 16) ** .95)]; })], d: { zh: '脖子细长，适合玄关', en: 'A long neck. Good in a hallway' } },
  disc: { zh: '平盘', en: 'Disc', cap: 39.7, mult: 1, p: [[.1, .5], [.24, .48], [.27, .44], ...Array.from({ length: 12 }, (_, i) => { const k = i + 1; return [r4(.27 + .73 * k / 12), r4(.44 - .44 * (k / 12) ** 1.7)]; })], d: { zh: '又扁又宽，适合低矮的房间', en: 'Wide and shallow. Good under a low ceiling' } }
};
const FINISH = {
  mustard: { zh: '芥末黄', en: 'Mustard', c: '#d99a1c', add: .04 }, graphite: { zh: '石墨黑', en: 'Graphite', c: '#33383a', add: 0 }, chalk: { zh: '粉笔白', en: 'Chalk', c: '#ebe8df', add: 0 },
  moss: { zh: '苔绿', en: 'Moss', c: '#5f8168', add: .04 }, brass: { zh: '拉丝黄铜', en: 'Brushed brass', c: '#c79a4e', add: .28 }
};
const SIZES = { 200: { price: 14, kg: .7, s: .5 }, 300: { price: 19, kg: 1.2, s: .66 }, 400: { price: 27, kg: 1.9, s: .82 }, 600: { price: 46, kg: 3.8, s: 1 } };
const TEMPS = { 2700: { c: '#ffc268', zh: '暖黄', en: 'Warm' }, 3000: { c: '#ffd79a', zh: '暖白', en: 'Soft white' }, 4000: { c: '#fff3df', zh: '自然白', en: 'Neutral' } };
const WALLS = { green: { c: '#23423a', zh: '深绿墙', en: 'Green wall' }, clay: { c: '#7d4334', zh: '陶土墙', en: 'Clay wall' }, slate: { c: '#3a434d', zh: '灰蓝墙', en: 'Slate wall' }, night: { c: '#1b1d1f', zh: '黑墙', en: 'Black wall' } };
const MARKETS = {
  eu: { zh: '欧盟', en: 'European Union', v: '230 V', s: 'E27', m: 'CE' }, uk: { zh: '英国', en: 'United Kingdom', v: '230 V', s: 'E27', m: 'UKCA / CE' }, us: { zh: '美国、加拿大', en: 'USA and Canada', v: '120 V', s: 'E26', m: 'UL / ETL / CSA' },
  au: { zh: '澳大利亚、新西兰', en: 'Australia and New Zealand', v: '230 V', s: 'E27', m: 'RCM' }, jp: { zh: '日本', en: 'Japan', v: '100 V', s: 'E26', m: 'PSE' }, cn: { zh: '中国', en: 'China', v: '220 V', s: 'E27', m: 'CCC' }
};
const TIERS = [[50, 0], [200, .08], [500, .15], [1000, .21]];
const SAMPLE = [
  { id: 'WS-0417', name: 'Marta Lindqvist', firm: 'Norrsken Cafés', email: 'marta@example.com', market: 'eu', note: 'Opening six cafés in spring. Could the first 100 ship early?', ago: 2, status: 0, cut: 0, days: 30, lines: [{ shape: 'cone', fin: 'moss', size: 300, cable: 2, temp: 2700, qty: 240 }, { shape: 'disc', fin: 'chalk', size: 600, cable: 1.5, temp: 3000, qty: 50 }] },
  { id: 'WS-0416', name: 'Daniel Osei', firm: 'Osei Interiors', email: 'daniel@example.com', market: 'uk', note: '', ago: 5, status: 1, cut: 3, days: 30, lines: [{ shape: 'bell', fin: 'brass', size: 400, cable: 3, temp: 2700, qty: 80 }] }
];
const T = {
  title: ['宽檐灯厂｜定制吊灯，在线报价', 'Wideshade: made-to-order pendant lamps'], concept: ['概念作品：宽檐是虚构的工厂，价格和订单都是演示。', 'Concept work: Wideshade is an invented factory. Prices and orders are a demo.'],
  skip: ['跳到正文', 'Skip to the content'], lang: ['English', '中文'], navDesign: ['设计', 'Design'], navMade: ['工艺', 'How it\u2019s made'], navList: ['询价单', 'Quote list'], navDesk: ['业务后台', 'Sales desk'], back: ['回到网站', 'Back to the site'],
  h1: ['你来设计，我们来做。', 'You design it. We make it.'], lead: ['调好灯罩，图纸和批量价格马上就有。', 'Set the shade, and the drawing and bulk price appear as you go.'],
  shape: ['灯罩', 'Shade'], fin: ['颜色和表面', 'Finish'], size: ['直径', 'Diameter'], cable: ['电线长度', 'Cable length'], temp: ['灯光颜色', 'Light colour'], dim: ['亮度', 'Brightness'], wall: ['换面墙看看', 'Try another wall'], qty: ['数量', 'Quantity'], market: ['卖到哪里？', 'Where will they be sold?'],
  each: ['每盏', 'each'], pcs: ['{n} 盏', '{n} lamps'], total: ['合计', 'Total'], addList: ['加入询价单', 'Add to quote list'], more: ['再加 {n} 盏，每盏降到 {p}', '{n} more brings it down to {p} each'], best: ['已经是最低单价', 'This is our lowest unit price'],
  sheet: ['规格单', 'Spec sheet'], sheetP: ['每改一处，尺寸和价格就跟着更新。可以打印，也可以存成 PDF。', 'Dimensions and prices follow every change. Print it or save it as a PDF.'], print: ['打印或存成 PDF', 'Print or save as PDF'], drawing: ['灯罩侧面图，直径 {d} 毫米，高 {h} 毫米', 'Side view of the shade, {d} mm across and {h} mm high'],
  material: ['材料', 'Material'], alu: ['旋压铝，1.2 毫米', 'Spun aluminium, 1.2 mm'], brassM: ['旋压黄铜，1 毫米', 'Spun brass, 1 mm'], inside: ['内壁', 'Inside'], insideV: ['哑光白', 'Matt white'], wiring: ['电压和灯头', 'Voltage and lampholder'], mark: ['当地通常要求的认证', 'Certification usually needed there'], markNote: ['认证测试另外报价。', 'Testing is quoted separately.'], bulb: ['灯泡', 'Bulb'], weight: ['单重', 'Weight each'], lead2: ['生产时间', 'Production time'], days: ['约 {n} 个工作日', 'About {n} working days'],
  ladder: ['数量和单价', 'Price by quantity'], ship: ['装箱', 'Shipping'], cbm: ['{v} 立方米，{k} 公斤', '{v} m³, {k} kg'], box20: ['占一个 20 尺集装箱的 {p}%', '{p}% of a 20 ft container'], boxN: ['约 {n} 个 40 尺高柜', 'About {n} × 40 ft high-cube containers'], fob: ['价格为宁波港离岸价（FOB），以美元计。', 'Prices are FOB Ningbo, in US dollars.'],
  range: ['四种灯罩', 'Four shades to start from'], rangeP: ['点一盏，拿去改。', 'Pick one and make it yours.'], use: ['用这个', 'Start with this'],
  made: ['一片金属，怎么变成灯', 'How a flat disc becomes a lamp'], steps: [[['旋压', '圆形金属片夹在模具上高速旋转，用滚轮一点点压成灯罩的形状。'], ['修边打磨', '切掉多余的边，把边缘卷好，再打磨到摸不到接缝。'], ['喷粉或拉丝', '铝罩喷粉后进烤箱固化，黄铜罩拉丝后上一层保护漆。'], ['装配点亮', '装好灯头和电线，每一盏都点亮检查，再装箱。']], [['Spin', 'A flat metal disc is clamped to a former and turned at speed while a roller presses it into shape.'], ['Trim and sand', 'The spare edge is cut away, the rim is rolled, and the surface is sanded until you can\u2019t feel a join.'], ['Coat or brush', 'Aluminium is powder-coated and cured in an oven. Brass is brushed, then lacquered.'], ['Wire and light', 'The lampholder and cable go in, and every lamp is switched on before it\u2019s boxed.']]],
  list: ['询价单', 'Quote list'], listEmpty: ['还没有灯。调好一盏，再加进来。', 'No lamps yet. Set one up and add it here.'], remove: ['删除', 'Remove'], est: ['预估总价', 'Estimated total'], form: ['发给业务员', 'Send it to our sales desk'], name: ['姓名', 'Your name'], firm: ['公司', 'Company'], email: ['邮箱', 'Email'], note: ['想说明的（可不填）', 'Anything we should know? (optional)'], send: ['发送询价', 'Send for a quote'], needName: ['请填写姓名。', 'Enter your name.'], needEmail: ['请填写有效的邮箱，例如 name@example.com。', 'Enter an email address like name@example.com.'],
  added: ['已加入询价单。', 'Added to your quote list.'], sent: ['已发送，编号 {n}。', 'Sent. Your reference is {n}.'], yours: ['我的询价', 'Your enquiries'], st: [['等待报价', '已报价', '已接受'], ['Waiting for a quote', 'Quoted', 'Accepted']], accept: ['接受报价', 'Accept this quote'], thanks: ['报价已接受。真实网站会在这里生成合同和付款说明。', 'Quote accepted. A real site would now issue a contract and payment details.'], valid: ['{n} 天内有效', 'Valid for {n} days'],
  desk: ['业务后台', 'Sales desk'], deskP: ['客户的询价已经整理好：灯的规格、数量、体积、目的地都在。填好折扣就能发出报价。', 'Enquiries arrive ready to price, with every spec, quantity, volume and market. Set a discount and send the quote.'], cut: ['再让利', 'Extra discount'], validF: ['有效天数', 'Days valid'], quote: ['发出报价', 'Send quote'], reply: ['客户会看到', 'What the buyer sees'], sample: ['示例', 'Sample'], ago: ['{n} 天前', '{n} days ago'], now: ['刚刚', 'Just now'], open: ['待报价', 'Waiting for a quote'], pipe: ['询价总额', 'Value of enquiries'], vol: ['总体积', 'Total volume'],
  hello: ['{x}，您好！您询价的 {n} 盏灯，总价 {p}（宁波港离岸价），约 {d} 个工作日完成，报价 {v} 天内有效。', 'Hello {x}, your {n} lamps come to {p} FOB Ningbo. They\u2019ll take about {d} working days, and this price is valid for {v} days.'],
  credit: ['概念作品，由 Tidewright 设计和开发。灯具图片是三维渲染，不是照片。', 'Concept site designed and built by Tidewright. The lamps are 3D renders, not photographs.'], reset: ['重置演示', 'Reset the demo'], specNo: ['规格编号', 'Spec no.'], less: ['减少', 'Less'], plus: ['增加', 'More'], full: ['换个数量试试。最少 50 盏。', 'Try another quantity. The minimum is 50.']
};
