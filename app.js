"use strict";
const $=id=>document.getElementById(id);
const map=q=>"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(q);
const oldRoute=(origin,destination,stops=[])=>"https://www.google.com/maps/dir/?api=1&origin="+encodeURIComponent(origin+", Cebu, Philippines")+"&destination="+encodeURIComponent(destination+", Cebu, Philippines")+(stops.length?"&waypoints="+encodeURIComponent(stops.map(s=>s+", Cebu, Philippines").join("|")):"")+"&travelmode=driving";
const ext=(url,label,cls="")=>`<a class="${cls}" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const loc=(name,q=name)=>[map(q),name+" 地圖"];
const web=(url,label)=>[url,label];
const boholLoc=(name,q=name)=>loc(name,q+", Bohol");
const smallLinks=links=>links?.length?`<div class="links-inline">${links.map(x=>ext(x[0],x[1])).join("")}</div>`:"";
const photoSources={
 city:["city","Ayala Center Cebu","https://www.trip.com/moments/detail/cebu-534-15446157/"],
 market:["market","Sugbo Mercado 夜市（舊址照片）","https://proudbisayabai.ph/story/2026/05/30/inquiries-emerge-regarding-the-reported-relocation-of-sugbo-mercado-and-pipeline-in-cebu-it-park.html"],
 heritage:["heritage","麥哲倫十字架","https://www.discoverasr.com/en/destinations/philippines/cebu/brushes-and-artifacts-cebu"],
 garden:["garden","Sirao 花園","https://www.kkday.com/ko/product/128549-cebu-mountain-tour-sirao-flower-garden-tops-lookout-temple-of-leah-philippines"],
 hills:["chocolate-hills","巧克力山","https://unsplash.com/s/photos/bohol"],
 tarsier:["tarsier","Corella 眼鏡猴保護區","https://commons.wikimedia.org/wiki/File:Tarsier_Sanctuary,_Corella,_Bohol_(2052878890).jpg"],
 loboc:["loboc","羅伯克河遊船午餐","https://www.getyourguide.com/panglao-l217868/bohol-chocolate-hills-tarsiers-and-loboc-river-adventure-t891844/"],
 shrine:["mactan-shrine","拉普拉普紀念碑","https://www.blakeerik.com/blog/2018/7/5/travel-guide-exploring-cebu-city-what-to-see-do-and-essential-information"],
 resort:["resort","Costabella 度假村","https://4travel.jp/os_hotel-10121576"]
};
const places={
 tpe:["桃園國際機場 T2","Taiwan Taoyuan International Airport Terminal 2, Taiwan"],
 airport:["麥克坦宿霧國際機場 T2","Mactan-Cebu International Airport Terminal 2, Lapu-Lapu, Cebu, Philippines"],
 quest:["Quest Hotel","Quest Hotel and Conference Center, Archbishop Reyes Ave, Cebu City, Philippines"],
 seda:["Seda Ayala Center Cebu","Seda Ayala Center Cebu, Cardinal Rosales Ave, Cebu City, Philippines"],
 ayala:["Ayala Center Cebu","Ayala Center Cebu, Cebu City, Philippines"],
 ayers:["Ayer's Lechon","Ayer's Lechon Cbloc Food Court, Ayala Central Bloc, Cebu IT Park, Cebu City, Philippines"],
 night:["Sugbo Mercado","Sugbo Mercado Cebu IT Park, Cebu City, Philippines"],
 cross:["麥哲倫十字架","Magellan's Cross, Cebu City, Philippines"],
 basilica:["聖嬰大教堂","Basilica Minore del Santo Niño de Cebu, Cebu City, Philippines"],
 fort:["聖佩德羅堡","Fort San Pedro, Cebu City, Philippines"],
 kkd:["KKD STK + BBQ","KKD STK + BBQ, M.J. Cuenco Ave, Cebu City, Philippines"],
 sirao:["Sirao 花園","Sirao Garden Little Amsterdam, Cebu City, Philippines"],
 leah:["莉亞神殿","Temple of Leah, Cebu City, Philippines"],
 house:["House of Lechon","House of Lechon, Acacia Street, Cebu City, Philippines"],
 sm:["SM Seaside City Cebu","SM Seaside City Cebu, Cebu City, Philippines"],
 pier:["宿霧 Pier 1","Cebu Pier 1 Passenger Terminal, Cebu City, Philippines"],
 port:["Tagbilaran 港","Tagbilaran City Tourist Port, Bohol, Philippines"],
 tarsier:["眼鏡猴保護區","Philippine Tarsier Sanctuary Corella, Bohol, Philippines"],
 loboc:["羅伯克河遊船","Loboc River Cruise, Loboc, Bohol, Philippines"],
 bilar:["Bilar 人造森林","Bilar Man-Made Forest, Loay Interior Road, Bilar, Bohol, Philippines"],
 hills:["巧克力山","Chocolate Hills Complex, Carmen, Bohol, Philippines"],
 savoy:["Savoy Hotel","Savoy Hotel Mactan Newtown, Newtown Boulevard, Lapu-Lapu, Cebu, Philippines"],
 mercure:["Mercure Mactan Cebu","Mercure Mactan Cebu, Newtown Boulevard, Lapu-Lapu, Cebu, Philippines"],
 costabella:["Costabella","Costabella Tropical Beach Hotel, Buyong, Maribago, Lapu-Lapu, Cebu, Philippines"],
 guitar:["Alegre Guitar Factory","Alegre Guitar Factory, Lapu-Lapu, Cebu, Philippines"],
 alfresco:["Mactan Alfresco","Mactan Alfresco, Mactan Newtown, Lapu-Lapu, Cebu, Philippines"],
 shrine:["麥克坦紀念公園","Mactan Shrine, Lapu-Lapu, Cebu, Philippines"],
 beach:["Mactan Newtown Beach","Mactan Newtown Beach, Lapu-Lapu, Cebu, Philippines"],
 cia:["CIA","Cebu International Academy, Mactan, Lapu-Lapu, Cebu, Philippines"],
 grocery:["The Mactan Newtown","The Mactan Newtown, Lapu-Lapu, Cebu, Philippines"]
};
const linkMap=k=>map(places[k][1]);
const directions=(a,b,mode)=>"https://www.google.com/maps/dir/?api=1&origin="+encodeURIComponent(places[a][1])+"&destination="+encodeURIComponent(places[b][1])+"&travelmode="+mode;
const book=(url,arrive,depart)=>url+"?checkin="+arrive+"&checkout="+depart+"&group_adults=4&no_rooms=2&group_children=0";
const hotels={
 quest:{name:"Quest Hotel & Conference Center Cebu",tag:"路線參考",when:"7/14–7/17 · 3 晚",desc:"Ayala 商圈旁，步行可到商場，適合市區及碼頭來回。",book:book("https://www.booking.com/hotel/ph/quest.html","2027-07-14","2027-07-17"),official:"https://questhotelcebu.com/",photo:"quest",source:"https://www.momondo.in/hotels/cebu-city/Quest-Hotel-Conference-Center---Cebu.mhd653556.ksp"},
 seda:{name:"Seda Ayala Center Cebu",tag:"同區備選",when:"7/14–7/17 · 3 晚",desc:"鄰近 Ayala Center，適合重視購物及住宿舒適度。",book:book("https://www.booking.com/hotel/ph/seda-ayala-center-cebu-cebu-city.html","2027-07-14","2027-07-17"),photo:"seda",source:"https://www.expedia.com/Cebu-Hotels-Seda-Ayala-Center-Cebu.h28957361.Hotel-Information"},
 savoy:{name:"Savoy Hotel Mactan Newtown",tag:"路線參考",when:"7/17–7/18 · 1 晚",desc:"Newtown 商圈內，前往機場與 CIA 方便。",book:book("https://www.booking.com/hotel/ph/savoy-mactan.html","2027-07-17","2027-07-18"),official:"https://www.savoyhotelmactan.com.ph/en",photo:"savoy",source:"https://www.facecebu.net/2019/11/megaworld-corp-opens-savoy-hotel-mactan.html"},
 mercure:{name:"Mercure Mactan Cebu",tag:"同區備選",when:"7/17–7/18 · 1 晚",desc:"Newtown 的另一家現代飯店，步行可到餐廳與商店。",book:"https://all.accor.com/hotel/C586/index.en.shtml#section-rooms",photo:"mercure",source:"https://all.accor.com/hotel/C586/index.en.shtml"},
 costabella:{name:"Costabella Tropical Beach Hotel",tag:"度假備選",when:"7/17–7/18 · 1 晚",desc:"Maribago 海濱度假村，海景、餐廳及 SPA；若選這間需重估隔天交通。",book:book("https://www.booking.com/hotel/ph/costabella-tropical-beach.html","2027-07-17","2027-07-18"),official:"https://costabellaresort.com/2024/",photo:"costabella",source:"https://www.booking.com/hotel/ph/costabella-tropical-beach.html"}
};
const hotelCard=k=>{const h=hotels[k];return `<article class="hotel-choice"><figure><img src="assets/${h.photo}.png" loading="lazy" alt="${h.name} 實景參考"><figcaption>${ext(h.source,"照片來源")}</figcaption></figure><div><span class="hotel-tag">${h.tag} · ${h.when}</span><h4>${h.name}</h4><p>${h.desc}</p><div class="links-inline">${ext(h.book,"查看房價・訂房","booking-link")}${ext(linkMap(k),"地圖")}${h.official?ext(h.official,"官網"):""}</div></div></article>`};
const L=(to,mode,time)=>({to,mode,time});
const row=(time,title,desc,place,leg=null,links=[],stay=[])=>({time,title,desc,place,leg,links,stay});
const ocean="https://www.oceanjet.net/";
const kkday="https://www.kkday.com/zh-tw/product/156551-bohol-tour-cebu-philippines";
const cebutours="https://www.cebutours.ph/package/bohol-countryside-tour/";
const grab="https://www.grab.com/ph/transport/";
const grabAirport="https://www.grab.com/global/airport-rides/mactan-cebu-international-airport/";
const boholKlook="https://www.klook.com/activity/3645-sightsee-bohol-tour-cebu/";
const ciaInfo="https://www.cebucia.com/en/about_us/about_us.php";
const days=[
 {date:"7/14（三）",title:"初見宿霧",short:"抵達・市區",desc:"上午抵達，放下行李後逛商場、吃烤乳豬，輕鬆開啟第一天。",photos:["city","market"],stay:"市區住宿 · 第 1 晚",rows:[
 row("05:00","桃園機場 T2 報到","08:00 長榮航空 BR281 直飛，先完成報到、掛行李和出境。","tpe",L("airport","直飛","2 小時 50 分"),[web("https://www.evaair.com/zh-tw/","長榮官網")]),
 row("10:50","抵達宿霧機場 T2","入境、領行李、換少量披索，預留 60–90 分鐘；四人帶大行李建議叫 6 座 Grab 並確認後車廂，裝不下就分兩台車。車程另加候車約 15–30 分鐘。","airport",L("quest","GrabCar","30–60 分"),[web(grabAirport,"機場 Grab 叫車資訊")]),
 row("12:30–13:30","飯店寄放行李／午餐前休息","先問是否能寄放行李，未到入住時間不用等房。建議 7/14–17 住兩間雙人房。以下飯店尚未預訂。","quest",L("ayala","步行或 Grab","5–15 分"),[],["quest","seda"]),
 row("14:00","Ayala Center Cebu","午餐、購物、SIM 卡與補給；室內商場適合第一天。","ayala",L("quest","步行或 Grab","5–15 分"),[web("https://www.ayalamalls.com/","Ayala Malls 官網")]),
 row("15:30","回飯店入住","確認入住房型與行李，休息一下再出發。","quest",L("ayers","GrabCar","10–25 分")),
 row("17:00","Ayer’s Lechon · IT Park","Ayala Central Bloc 美食區分店，品嘗菲律賓烤乳豬。","ayers",L("night","步行","5–15 分（以新址為準）"),[web("https://www.cebuayerslechon.com/","店家官網")]),
 row("19:00","Sugbo Mercado 夜市（待確認）","小吃與飲料。2026 年有搬遷消息，若新址不順路或未營業，就留在 Central Bloc 用餐。","night",L("quest","GrabCar","10–25 分（視實際位置）"),[web("https://suroy.ph/sugbo-mercado-relocation-cebu-it-park/","夜市搬遷資訊")]),
 row("21:00","回飯店休息","首日不排需準時報到的活動。","quest")],tip:"市區叫車使用 Grab，不是 Uber；四人需確認車型與行李空間。日期與交通皆以現場為準。"},
 {date:"7/15（四）",title:"散步古城，走進花園",short:"古城・山景",desc:"三個古蹟集中在老城區，步行即可；午後才上山。",photos:["heritage","garden"],stay:"市區原飯店 · 第 2 晚",rows:[
 row("08:30","飯店早餐、出發","帶水、雨具、現金與適合教堂的服裝。市區這段估計車程 15–30 分鐘，早尖峰或下雨可能更久，另留候車 15–30 分鐘。","quest",L("cross","GrabCar","15–30 分"),[web(grab,"Grab 官方叫車資訊")]),
 row("09:15","麥哲倫十字架","欣賞歷史地標，與聖嬰大教堂相鄰。","cross",L("basilica","步行","1–3 分"),[web("https://etourism.e.gov.ph/places/magellan-s-cross","官方景點介紹")]),
 row("09:45","聖嬰大教堂","欣賞教堂建築，注意禮儀，參觀時段依現場為準。","basilica",L("fort","步行","8–15 分"),[web("https://etourism.e.gov.ph/places/basilica-del-santo-nino","官方景點介紹")]),
 row("11:00","聖佩德羅堡 Fort San Pedro","石造古堡、庭院與歷史展示。","fort",L("kkd","步行","約 5–10 分")),
 row("12:00","KKD STK + BBQ（午餐推薦）","古堡附近的菲律賓料理與海鮮店，餐後與山區預約司機會合。","kkd",L("sirao","司機包車","55–85 分"),[web("https://cebu-sakura.com/en/shop/article/index/66/","餐廳介紹")]),
 row("14:00","Sirao 花園","拍花海和山景；遇大雨不勉強上山。","sirao",L("leah","同一位司機包車","30–50 分"),[web("https://cebu-hoppy.com/en/blogs/spot/sirao-garden","景點攻略")]),
 row("16:00","Temple of Leah 莉亞神殿","參觀神殿與市景，請原司機等待並載回市區。","leah",L("house","同一位司機包車","45–75 分")),
 row("18:30","House of Lechon（晚餐推薦）","Acacia Street 分店，可選烤乳豬和其他在地料理。","house",L("quest","步行／Grab","5–15 分"),[web("https://www.google.com/maps/search/?api=1&query=House+of+Lechon+Acacia+Cebu","餐廳評論")]),
 row("20:00","回飯店休息","若山區取消，可改逛 SM Seaside City Cebu。","quest",null,[web(linkMap("sm"),"雨天備案・SM Seaside 地圖")])],tip:"包車是預約有司機的車，不用自己開。上午 Grab＋步行，市區或商場附近通常較方便叫車，但不保證即時有車；山區不一定叫得到回程 Grab，建議安排有司機的私人車，確認等候、燃油、停車及回市區費用。"},
 {date:"7/16（五）",title:"薄荷島的綠色奇景",short:"薄荷島・陸遊",desc:"來回搭快船，四人一日遊。巧克力山、眼鏡猴、羅伯克河，全程不需游泳。",photos:["hills","tarsier","loboc"],stay:"市區原飯店 · 第 3 晚",rows:[
 row("04:45","飯店早餐盒／接送","建議提前訂「宿霧出發」四人私人陸遊，選含來回快船船票、兩地接送、島上司機與午餐的方案；已含船票就不用重複購買。2027 年 7/16 名額尚待確認，可於 5–6 月開始查，開放即預約。","quest",L("pier","接送車／Grab","15–30 分"),[web(kkday,"KKday 中文一日遊"),web(boholKlook,"Klook 薄荷島私人一日遊"),web(cebutours,"Cebu Tours 私人一日遊")]),
 row("05:15","宿霧 Pier 1 報到","OceanJet 建議開船前 1 小時抵達，報到於開船前 30 分鐘截止；帶有效身分證件／護照。暫以 06:30 班次規劃，非已確認 2027 船班。","pier",L("port","OceanJet 快船","約 2 小時"),[web(ocean,"OceanJet 船票、班次")]),
 row("08:30–09:00","抵達 Tagbilaran 港","下船與島上司機會合，確認當日回程及景點取捨。","port",L("tarsier","私人接送車","25–35 分")),
 row("09:30","Corella 眼鏡猴保護區","保持安靜，不觸摸、不開閃光燈。預訂時確認業者實際安排 Corella 或 Bilar 保護區，路線可能不同。","tarsier",L("loboc","私人接送車","30–45 分")),
 row("11:15–12:30","Loboc River 羅伯克河遊船午餐","在船上吃自助餐、看沿岸景色，不用下水。請業者確認是否含餐。","loboc",L("bilar","私人接送車","20–30 分")),
 row("13:00","Bilar 人造森林","沿途短暫欣賞，務必在安全處停車拍照。","bilar",L("hills","私人接送車","20–30 分"),[web("https://philippines.travel/activities/bilar-man-made-forest/index","官方森林攻略")]),
 row("13:45–14:45","巧克力山觀景台","七月山丘可能是綠色，可依體力選擇步行階梯。","hills",L("port","私人接送車","約 90–120 分"),[web("https://guidetothephilippines.ph/articles/ultimate-guides/chocolate-hills-bohol-travel-guide","巧克力山攻略"),web("https://etourism.e.gov.ph/places/chocolate-hills","官方景點與交通")]),
 row("16:15–17:00","Tagbilaran 港報到","回程船票也要先訂；至少提前 1 小時到港。若船班較早，縮短景點停留，必要時取消森林。","port",L("pier","OceanJet 快船","約 2 小時"),[web(ocean,"回程船班／停航公告")]),
 row("傍晚～夜間","回到宿霧 Pier 1","以實際船班決定抵達時間，不再排固定活動。","pier",L("quest","接送車／Grab","15–30 分")),
 row("晚間","回原飯店休息","可在飯店或商圈簡單用餐。行李一直留在市區飯店。","quest")],tip:"Cebu Tours 先前查詢四人價格為 ₱6,100／人（合計 ₱24,400），以 2027 報價為準。確認船票、兩端接送、午餐、門票與退改規則。若自行訂而非套裝，須分別訂妥 OceanJet 來回船票與島上私人車。不重複買票。風浪或停航時改市區活動。"},
 {date:"7/17（六）",title:"麥克坦島慢旅行",short:"麥克坦・陸遊",desc:"搬到 Newtown 一帶，走訪手工吉他、歷史園區與海景，不需下水。",photos:["shrine","resort"],stay:"麥克坦 · 第 4 晚",rows:[
 row("08:30","市區飯店早餐、退房","四人帶行李叫 6 座 Grab 或分兩台車，確認行李空間。","quest",L("savoy","GrabCar","40–70 分")),
 row("10:00","麥克坦飯店寄放行李","建議 7/17–18 住兩間雙人房。下列飯店尚未預訂，優先選 Newtown。","savoy",L("guitar","GrabCar","20–35 分"),[],["savoy","mercure","costabella"]),
 row("11:00","Alegre Guitar Factory","認識手工吉他製作，先確認週六開放，若休息就回 Newtown。","guitar",L("alfresco","GrabCar","20–35 分"),[web("https://cebu-hoppy.com/en/blogs/useful-information/mactan-kanko-map","麥克坦景點地圖攻略")]),
 row("12:30","Mactan Alfresco（午餐推薦）","Newtown 美食區，找海鮮或菲式料理；先確認菜單價格。","alfresco",L("shrine","步行或 Grab","5–15 分")),
 row("14:00","麥克坦紀念公園","拉普拉普紀念碑與歷史園區，散步、拍照。","shrine",L("savoy","步行或 Grab","5–15 分"),[web("https://www.waterfronthotels.com.ph/waterfront-airport-hotel-casino/mactan-cebu-tourist-spots/","麥克坦旅遊介紹")]),
 row("15:00","回飯店入住","辦好入住、放行李，休息後再出門。","savoy",L("beach","步行或飯店接駁","10–20 分")),
 row("15:30","Newtown Beach 散步／海景咖啡","不需游泳，海灘入口費、飯店接駁與開放狀況先確認。","beach",L("cia","GrabCar","10–25 分")),
 row("16:30","CIA 周邊（選擇性）","須事先取得校方同意才能入內參觀；否則只看周邊或改休息。","cia",L("grocery","GrabCar","10–25 分"),[web("https://www.cebucia.com/en/about_us/about_us.php","校方資訊")]),
 row("17:30","The Mactan Newtown 採買、晚餐","在商圈採買日用品、簡單聚餐；不需跑遠。","grocery",L("savoy","步行","5–15 分")),
 row("20:00","回飯店整理行李","隔天四人一起到機場；確認早餐、退房，建議前一晚請飯店安排能載四人及全部行李的車，或分兩台。","savoy")],tip:"換到麥克坦是為了隔天送機及入住。若選 Costabella 等其他飯店，需依新的出發地重新查看車程。"},
 {date:"7/18（日）",title:"機場會合・旅程最後一天",short:"機場・學校接機",desc:"四人一起退房前往機場；兩人搭 12:15 班機返台，另兩人於機場等候 CIA 接機。接機時間及地點待校方確認。",photos:[],stay:"15:00 CIA 入住 · 接機待確認",rows:[
 row("07:00–08:00","四人早餐、整理行李、退房","四人一起帶行李離開飯店，08:00–08:15 出發。清晨、下雨或行李多時叫車需預留時間；建議前一晚安排飯店接送車或兩台 Grab。麥克坦 Newtown 至機場預留 20–40 分車程。","savoy",L("airport","GrabCar／預約車","20–40 分"),[web(grabAirport,"機場 Grab 叫車資訊")]),
 row("08:45–09:15","四人抵達機場 T2・兩人報到","最晚目標 09:15 到機場；7/18 返台的兩人先辦理報到、託運與出境，另兩人準備在約定的公共集合點等校方。","airport",L("tpe","12:15 直飛","2 小時 55 分"),[web("https://www.evaair.com/zh-tw/","航空公司報到資訊")]),
 row("12:15 → 15:10","7/18 返台航班（2 人）","BR282：CEB T2 12:15 起飛，TPE T2 15:10 抵達。","tpe"),
 row("08:45–09:15","四人抵達機場 T2・兩人等待接機","與返台的兩人道別後，留在機場公共區域；帶好護照、入學文件、行李及校方聯絡資訊。不要進入出境管制區。","airport"),
 row("時間待確認","在機場與 CIA 接機人員會合","先告知校方 7/14 已抵達宿霧，7/18 約 09:00 四人到機場，請確認無當日入境航班能否參加接機、集合地點、時間與費用。若校方無法安排，再改叫車。","airport",L("cia","CIA 接機車","約 15–30 分（估算）"),[web(ciaInfo,"CIA 校方資訊")]),
 row("15:00","CIA 辦理入住","依入學許可書安排；若接機提前抵達，依校方指示等候或辦理入住、整理行李。","cia")],tip:"四人一起去機場，再分為返台及學校接機兩組。接機尚未確認，勿把抵達機場時間當作接機時間。12:15 返台班機不能等到 15:00 正式入住；7/17 如要先看校園仍需校方同意。8/14 返台同樣搭 BR282，建議 09:15 前到機場。"}
];
function legAction(r){if(!r.leg)return "";const {to,mode}=r.leg;let url,label;if(mode.includes("快船")){url=ocean;label="查船班"}else if(mode.includes("直飛")){url="https://www.evaair.com/zh-tw/";label="航班資訊"}else{url=directions(r.place,to,mode.startsWith("步行")?"walking":"driving");label="查看路線"}return ext(url,label,"rp-route-link");}
function renderDays(){
 $("days").innerHTML=days.map((d,i)=>`<article class="day-section" id="day${i+1}" ${i?"hidden":""}><div class="day-header compact-day"><div class="day-header-copy"><div class="day-date">DAY ${i+1} · ${d.date}</div><h3>${d.title}</h3><p>${d.desc}</p></div><p class="day-stay">⌂ ${d.stay}${i===1||i===2?' · <a href="#city-hotels">查看住宿</a>':""}</p></div><details class="day-tip compact-tip"><summary>當日注意事項</summary><p>${d.tip}</p></details></article>`).join("");
}
renderDays();
const navLinks=[...document.querySelectorAll(".anchor-nav a")];
function activeSection(){let current="";const header=document.querySelector(".topbar").getBoundingClientRect().height;for(const a of navLinks){const el=$(a.dataset.section);if(el&&!el.hidden&&el.getBoundingClientRect().top<=Math.min(header+250,window.innerHeight*.45))current=a.dataset.section;}for(const a of navLinks){if(a.dataset.section===current){a.classList.add("active");a.setAttribute("aria-current","location")}else{a.classList.remove("active");a.removeAttribute("aria-current")}}}
let pending=false;window.addEventListener("scroll",()=>{if(!pending){pending=true;requestAnimationFrame(()=>{activeSection();pending=false})}},{passive:true});window.addEventListener("resize",activeSection);window.addEventListener("load",activeSection);activeSection();
const budget=[["四晚飯店住宿",3000,5000],["薄荷島一日遊",3000,4500],["山區包車與 Grab",1000,1600],["餐飲",1500,2500],["門票與按摩",800,1500],["購物與其他",1000,2000]];
function renderBudget(n){$("budgetLabel").textContent=n===1?"每人預估 · NT$":"四人合計預估 · NT$";$("budgetAmount").textContent=(budget.reduce((s,b)=>s+b[1],0)*n).toLocaleString()+"–"+(budget.reduce((s,b)=>s+b[2],0)*n).toLocaleString();$("budgetRows").innerHTML=budget.map(([name,low,high])=>`<div class="budget-row"><div><span>${name}</span><span>NT$ ${(low*n).toLocaleString()}–${(high*n).toLocaleString()}</span></div><div class="bar"><i style="width:${high/5000*100}%"></i></div></div>`).join("");$("oneBudget").classList.toggle("selected",n===1);$("fourBudget").classList.toggle("selected",n===4);$("oneBudget").setAttribute("aria-pressed",n===1);$("fourBudget").setAttribute("aria-pressed",n===4)}
$("oneBudget").addEventListener("click",()=>renderBudget(1));$("fourBudget").addEventListener("click",()=>renderBudget(4));renderBudget(1);
const resources=[
 ["肉比頭 · 中文遊記","宿霧市與麥克坦島自由行攻略","跨區域的景點、住宿與交通安排。","https://zoebitalk.com/philippines/cebu/cebu-city-mactan/"],
 ["Nick.Day921 · 中文文章","宿霧自由行怎麼玩？","比較宿霧各區域的旅遊特色。","https://www.nick0921.com/post/cebu-travel-guide/"],
 ["Grab · 官方資訊","菲律賓叫車","使用 GrabCar，四人有行李時查看 6-Seater。","https://www.grab.com/ph/transport/"],
 ["PAGASA · 官方資訊","颱風與氣候資訊","雨季出發前查看最新天氣與海況。","https://pagasa.dost.gov.ph/climate/tropical-cyclone-information"]
];
$("resourceGrid").innerHTML=resources.map(r=>`<a class="resource-card" href="${r[3]}" target="_blank" rel="noopener noreferrer"><small>${r[0]}</small><h4>${r[1]}</h4><p>${r[2]}</p></a>`).join("");
const checks=[["確認四人機票","7/14 BR281 08:00 出發；7/18、8/14 BR282 均 12:15 回程。核對開票與護照姓名。"],["簽證與 SSP","確認提前 4 天入境及 32 個日曆日的合法停留期限。"],["短期入境資格、護照與保險","依 2027 年當時政策確認；所有旅客確認護照效期。"],["訂兩間雙人房 × 4 晚","7/14–17 市區住三晚；7/17–18 麥克坦住一晚。優先可取消房價。"],["預訂薄荷島一日遊與山區車輛","確認套裝是否包含兩段船票（勿重複買）、接送、午餐、門票及天候停航退改；山區確認司機等候。"],["確認 CIA 7/17 家長參觀","家長能否進入校園須經校方同意。"],["確認 CIA 7/18 機場接機","7/14 已入境，7/18 約 09:00 到機場；確認是否能接機、集合點、時間與費用。"],["7/18 四人機場交通","預約能載四人及全部行李的車，或分兩台；09:15 前抵達機場，兩人返台、兩人等接機。"],["確認免費行李額度","去程每人託運 1 件 23 kg；回程每人 2 件各 23 kg；手提每人 1 件 7 kg。核對各自電子機票。"],["出發前秤重並確認行李尺寸","託運每件三邊合計 ≤ 158 cm；登機箱 56 × 36 × 23 cm 或總和 ≤ 115 cm。出發前及回程前都要確認。"]];
let status={};try{status=JSON.parse(localStorage.getItem("cebu-2027-checks")||"{}")||{};if(localStorage.getItem("cebu-2027-plan")!=="bohol-v2"){delete status[3];delete status[4];localStorage.setItem("cebu-2027-plan","bohol-v2")}if(localStorage.getItem("cebu-2027-airport-pickup")!=="v1"){delete status[6];delete status[7];localStorage.setItem("cebu-2027-airport-pickup","v1")}}catch{}
function updateChecks(){let total=checks.filter((_,i)=>status[i]).length;$("progress-count").textContent=`${total} / ${checks.length} 已確認`;$("progress-bar").style.width=`${total/checks.length*100}%`;try{localStorage.setItem("cebu-2027-checks",JSON.stringify(status))}catch{}}
function renderChecks(){$("checkItems").innerHTML=checks.map(([title,desc],i)=>`<label class="check-row"><input type="checkbox" data-check="${i}" ${status[i]?"checked":""}><span><strong>${title}</strong><small>${desc}</small></span></label>`).join("");$("checkItems").querySelectorAll("input").forEach(x=>x.addEventListener("change",()=>{status[x.dataset.check]=x.checked;updateChecks()}));updateChecks()}
$("resetChecks").addEventListener("click",()=>{status={};renderChecks()});renderChecks();
