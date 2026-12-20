const current={"schemaVersion":3,"balanceVersion":"0.3.0","title":"Kotoba Quest","economy":{"startPD":0,"startKP":0,"baseOfflineSec":7200,"priceGrowth":1.15,"priceRounding":"ceilEach","maxUnitsPerRow":100,"previousRowManagedUnits":10,"offline":{"reservoirSec":300,"refillPerForegroundSec":2,"tailBps":3500,"rpCapSec":86400}},"quiz":{"activeCourse":"jpNames","roundSize":3,"choiceCount":4,"newItemsPerDay":6,"kpPerFirstTry":1,"kpFullRound":1,"kpDailyLimit":16,"dayBoundary":"Asia/Tokyo","review":{"delayAfterSuccessSec":[600,86400,259200,604800,1209600,2592000],"retrySec":120,"dropStages":1},"courses":[{"id":"jpNames","label":"Pokémon names · Katakana","rotation":["kanaToName","nameToKana","kanaToRomaji"],"items":[{"id":"dex0001","meaning":"Bulbasaur","kana":"フシギダネ","romaji":"fushigidane","aliases":[],"hint":"Sound it out. フ · シ · ギ · ダ · ネ."},{"id":"dex0002","meaning":"Ivysaur","kana":"フシギソウ","romaji":"fushigisou","aliases":[],"hint":"Sound it out. フ · シ · ギ · ソ · ウ."},{"id":"dex0003","meaning":"Venusaur","kana":"フシギバナ","romaji":"fushigibana","aliases":[],"hint":"Sound it out. フ · シ · ギ · バ · ナ."},{"id":"dex0004","meaning":"Charmander","kana":"ヒトカゲ","romaji":"hitokage","aliases":[],"hint":"Read ヒ・ト・カ・ゲ. The last sound is ge."},{"id":"dex0005","meaning":"Charmeleon","kana":"リザード","romaji":"rizādo","aliases":["rizaado"],"hint":"Hold each long sound marked ー. リ · ザ · ー · ド"},{"id":"dex0006","meaning":"Charizard","kana":"リザードン","romaji":"rizādon","aliases":["rizaadon"],"hint":"Hold each long sound marked ー. リ · ザ · ー · ド · ン"},{"id":"dex0007","meaning":"Squirtle","kana":"ゼニガメ","romaji":"zenigame","aliases":[],"hint":"The first sound is ze. The last two are ga + me."},{"id":"dex0008","meaning":"Wartortle","kana":"カメール","romaji":"kamēru","aliases":["kameeru"],"hint":"Hold each long sound marked ー. カ · メ · ー · ル"},{"id":"dex0009","meaning":"Blastoise","kana":"カメックス","romaji":"kamekkusu","aliases":[],"hint":"Pause for ッ before the next consonant. カ · メ · ッ · ク · ス"},{"id":"dex0010","meaning":"Caterpie","kana":"キャタピー","romaji":"kyatapī","aliases":["kyatapii"],"hint":"キャ is kya. Hold the final ピ."},{"id":"dex0011","meaning":"Metapod","kana":"トランセル","romaji":"toranseru","aliases":[],"hint":"Give ン its own beat. ト · ラ · ン · セ · ル"},{"id":"dex0012","meaning":"Butterfree","kana":"バタフリー","romaji":"batafurī","aliases":["batafurii"],"hint":"フ is fu. Hold the final リ."},{"id":"dex0013","meaning":"Weedle","kana":"ビードル","romaji":"bīdoru","aliases":["biidoru"],"hint":"Hold each long sound marked ー. ビ · ー · ド · ル"},{"id":"dex0014","meaning":"Kakuna","kana":"コクーン","romaji":"kokūn","aliases":["kokuun"],"hint":"Hold each long sound marked ー. コ · ク · ー · ン"},{"id":"dex0015","meaning":"Beedrill","kana":"スピアー","romaji":"supiā","aliases":["supiaa"],"hint":"Hold each long sound marked ー. ス · ピ · ア · ー"},{"id":"dex0016","meaning":"Pidgey","kana":"ポッポ","romaji":"poppo","aliases":[],"hint":"Pause for ッ before the next consonant. ポ · ッ · ポ"},{"id":"dex0017","meaning":"Pidgeotto","kana":"ピジョン","romaji":"pijon","aliases":[],"hint":"Give ン its own beat. ピ · ジョ · ン"},{"id":"dex0018","meaning":"Pidgeot","kana":"ピジョット","romaji":"pijotto","aliases":[],"hint":"Pause for ッ before the next consonant. ピ · ジョ · ッ · ト"},{"id":"dex0019","meaning":"Rattata","kana":"コラッタ","romaji":"koratta","aliases":[],"hint":"Pause for ッ before the next consonant. コ · ラ · ッ · タ"},{"id":"dex0020","meaning":"Raticate","kana":"ラッタ","romaji":"ratta","aliases":[],"hint":"Pause for ッ before the next consonant. ラ · ッ · タ"},{"id":"dex0021","meaning":"Spearow","kana":"オニスズメ","romaji":"onisuzume","aliases":[],"hint":"Sound it out. オ · ニ · ス · ズ · メ."},{"id":"dex0022","meaning":"Fearow","kana":"オニドリル","romaji":"onidoriru","aliases":[],"hint":"Sound it out. オ · ニ · ド · リ · ル."},{"id":"dex0023","meaning":"Ekans","kana":"アーボ","romaji":"ābo","aliases":["aabo"],"hint":"Hold each long sound marked ー. ア · ー · ボ"},{"id":"dex0024","meaning":"Arbok","kana":"アーボック","romaji":"ābokku","aliases":["aabokku"],"hint":"Pause for ッ before the next consonant. ア · ー · ボ · ッ · ク"},{"id":"dex0025","meaning":"Pikachu","kana":"ピカチュウ","romaji":"pikachuu","aliases":[],"hint":"Blend the small kana with the sound before it. ピ · カ · チュ · ウ"},{"id":"dex0026","meaning":"Raichu","kana":"ライチュウ","romaji":"raichuu","aliases":[],"hint":"Blend the small kana with the sound before it. ラ · イ · チュ · ウ"},{"id":"dex0027","meaning":"Sandshrew","kana":"サンド","romaji":"sando","aliases":[],"hint":"Give ン its own beat. サ · ン · ド"},{"id":"dex0028","meaning":"Sandslash","kana":"サンドパン","romaji":"sandopan","aliases":[],"hint":"Give ン its own beat. サ · ン · ド · パ · ン"},{"id":"dex0029","meaning":"Nidoran♀","kana":"ニドラン♀","romaji":"nidoranmesu","aliases":[],"hint":"♀ reads mesu. Keep the final n in nidoran."},{"id":"dex0030","meaning":"Nidorina","kana":"ニドリーナ","romaji":"nidorīna","aliases":["nidoriina"],"hint":"Hold each long sound marked ー. ニ · ド · リ · ー · ナ"},{"id":"dex0031","meaning":"Nidoqueen","kana":"ニドクイン","romaji":"nidokuin","aliases":[],"hint":"Give ン its own beat. ニ · ド · ク · イ · ン"},{"id":"dex0032","meaning":"Nidoran♂","kana":"ニドラン♂","romaji":"nidoran'osu","aliases":[],"hint":"♂ reads osu. Separate n from o with an apostrophe."},{"id":"dex0033","meaning":"Nidorino","kana":"ニドリーノ","romaji":"nidorīno","aliases":["nidoriino"],"hint":"Hold each long sound marked ー. ニ · ド · リ · ー · ノ"},{"id":"dex0034","meaning":"Nidoking","kana":"ニドキング","romaji":"nidokingu","aliases":[],"hint":"Give ン its own beat. ニ · ド · キ · ン · グ"},{"id":"dex0035","meaning":"Clefairy","kana":"ピッピ","romaji":"pippi","aliases":[],"hint":"Pause for ッ before the next consonant. ピ · ッ · ピ"},{"id":"dex0036","meaning":"Clefable","kana":"ピクシー","romaji":"pikushī","aliases":["pikushii"],"hint":"Hold each long sound marked ー. ピ · ク · シ · ー"},{"id":"dex0037","meaning":"Vulpix","kana":"ロコン","romaji":"rokon","aliases":[],"hint":"The final ン is a separate beat."},{"id":"dex0038","meaning":"Ninetales","kana":"キュウコン","romaji":"kyuukon","aliases":[],"hint":"Give ン its own beat. キュ · ウ · コ · ン"},{"id":"dex0039","meaning":"Jigglypuff","kana":"プリン","romaji":"purin","aliases":[],"hint":"Give ン its own beat. プ · リ · ン"},{"id":"dex0040","meaning":"Wigglytuff","kana":"プクリン","romaji":"pukurin","aliases":[],"hint":"Give ン its own beat. プ · ク · リ · ン"},{"id":"dex0041","meaning":"Zubat","kana":"ズバット","romaji":"zubatto","aliases":[],"hint":"Pause for ッ before the next consonant. ズ · バ · ッ · ト"},{"id":"dex0042","meaning":"Golbat","kana":"ゴルバット","romaji":"gorubatto","aliases":[],"hint":"Pause for ッ before the next consonant. ゴ · ル · バ · ッ · ト"},{"id":"dex0043","meaning":"Oddish","kana":"ナゾノクサ","romaji":"nazonokusa","aliases":[],"hint":"Sound it out. ナ · ゾ · ノ · ク · サ."},{"id":"dex0044","meaning":"Gloom","kana":"クサイハナ","romaji":"kusaihana","aliases":[],"hint":"Sound it out. ク · サ · イ · ハ · ナ."},{"id":"dex0045","meaning":"Vileplume","kana":"ラフレシア","romaji":"rafureshia","aliases":[],"hint":"Sound it out. ラ · フ · レ · シ · ア."},{"id":"dex0046","meaning":"Paras","kana":"パラス","romaji":"parasu","aliases":[],"hint":"Sound it out. パ · ラ · ス."},{"id":"dex0047","meaning":"Parasect","kana":"パラセクト","romaji":"parasekuto","aliases":[],"hint":"Sound it out. パ · ラ · セ · ク · ト."},{"id":"dex0048","meaning":"Venonat","kana":"コンパン","romaji":"konpan","aliases":[],"hint":"Give ン its own beat. コ · ン · パ · ン"},{"id":"dex0049","meaning":"Venomoth","kana":"モルフォン","romaji":"morufon","aliases":[],"hint":"Give ン its own beat. モ · ル · フォ · ン"},{"id":"dex0050","meaning":"Diglett","kana":"ディグダ","romaji":"diguda","aliases":[],"hint":"Sound it out. ディ · グ · ダ."},{"id":"dex0051","meaning":"Dugtrio","kana":"ダグトリオ","romaji":"dagutorio","aliases":[],"hint":"Sound it out. ダ · グ · ト · リ · オ."},{"id":"dex0052","meaning":"Meowth","kana":"ニャース","romaji":"nyāsu","aliases":["nyaasu"],"hint":"Hold each long sound marked ー. ニャ · ー · ス"},{"id":"dex0053","meaning":"Persian","kana":"ペルシアン","romaji":"perushian","aliases":[],"hint":"Give ン its own beat. ペ · ル · シ · ア · ン"},{"id":"dex0054","meaning":"Psyduck","kana":"コダック","romaji":"kodakku","aliases":[],"hint":"Small ッ doubles the k in ク."},{"id":"dex0055","meaning":"Golduck","kana":"ゴルダック","romaji":"gorudakku","aliases":[],"hint":"Pause for ッ before the next consonant. ゴ · ル · ダ · ッ · ク"},{"id":"dex0056","meaning":"Mankey","kana":"マンキー","romaji":"mankī","aliases":["mankii"],"hint":"Hold each long sound marked ー. マ · ン · キ · ー"},{"id":"dex0057","meaning":"Primeape","kana":"オコリザル","romaji":"okorizaru","aliases":[],"hint":"Sound it out. オ · コ · リ · ザ · ル."},{"id":"dex0058","meaning":"Growlithe","kana":"ガーディ","romaji":"gādi","aliases":["gaadi"],"hint":"ガー is long. ディ is di."},{"id":"dex0059","meaning":"Arcanine","kana":"ウインディ","romaji":"uindi","aliases":[],"hint":"ウ and イ are full-size. ディ is one sound."},{"id":"dex0060","meaning":"Poliwag","kana":"ニョロモ","romaji":"nyoromo","aliases":[],"hint":"Blend the small kana with the sound before it. ニョ · ロ · モ"},{"id":"dex0061","meaning":"Poliwhirl","kana":"ニョロゾ","romaji":"nyorozo","aliases":[],"hint":"Blend the small kana with the sound before it. ニョ · ロ · ゾ"},{"id":"dex0062","meaning":"Poliwrath","kana":"ニョロボン","romaji":"nyorobon","aliases":[],"hint":"Give ン its own beat. ニョ · ロ · ボ · ン"},{"id":"dex0063","meaning":"Abra","kana":"ケーシィ","romaji":"kēshii","aliases":["keeshii"],"hint":"Hold each long sound marked ー. ケ · ー · シィ"},{"id":"dex0064","meaning":"Kadabra","kana":"ユンゲラー","romaji":"yungerā","aliases":["yungeraa"],"hint":"Hold each long sound marked ー. ユ · ン · ゲ · ラ · ー"},{"id":"dex0065","meaning":"Alakazam","kana":"フーディン","romaji":"fūdin","aliases":["fuudin"],"hint":"Hold each long sound marked ー. フ · ー · ディ · ン"},{"id":"dex0066","meaning":"Machop","kana":"ワンリキー","romaji":"wanrikī","aliases":["wanrikii"],"hint":"Hold each long sound marked ー. ワ · ン · リ · キ · ー"},{"id":"dex0067","meaning":"Machoke","kana":"ゴーリキー","romaji":"gōrikī","aliases":["goorikii"],"hint":"Hold each long sound marked ー. ゴ · ー · リ · キ · ー"},{"id":"dex0068","meaning":"Machamp","kana":"カイリキー","romaji":"kairikī","aliases":["kairikii"],"hint":"Hold each long sound marked ー. カ · イ · リ · キ · ー"},{"id":"dex0069","meaning":"Bellsprout","kana":"マダツボミ","romaji":"madatsubomi","aliases":[],"hint":"Sound it out. マ · ダ · ツ · ボ · ミ."},{"id":"dex0070","meaning":"Weepinbell","kana":"ウツドン","romaji":"utsudon","aliases":[],"hint":"Give ン its own beat. ウ · ツ · ド · ン"},{"id":"dex0071","meaning":"Victreebel","kana":"ウツボット","romaji":"utsubotto","aliases":[],"hint":"Pause for ッ before the next consonant. ウ · ツ · ボ · ッ · ト"},{"id":"dex0072","meaning":"Tentacool","kana":"メノクラゲ","romaji":"menokurage","aliases":[],"hint":"Sound it out. メ · ノ · ク · ラ · ゲ."},{"id":"dex0073","meaning":"Tentacruel","kana":"ドククラゲ","romaji":"dokukurage","aliases":[],"hint":"Sound it out. ド · ク · ク · ラ · ゲ."},{"id":"dex0074","meaning":"Geodude","kana":"イシツブテ","romaji":"ishitsubute","aliases":[],"hint":"Sound it out. イ · シ · ツ · ブ · テ."},{"id":"dex0075","meaning":"Graveler","kana":"ゴローン","romaji":"gorōn","aliases":["goroon"],"hint":"Hold each long sound marked ー. ゴ · ロ · ー · ン"},{"id":"dex0076","meaning":"Golem","kana":"ゴローニャ","romaji":"gorōnya","aliases":["goroonya"],"hint":"Hold each long sound marked ー. ゴ · ロ · ー · ニャ"},{"id":"dex0077","meaning":"Ponyta","kana":"ポニータ","romaji":"ponīta","aliases":["poniita"],"hint":"Hold each long sound marked ー. ポ · ニ · ー · タ"},{"id":"dex0078","meaning":"Rapidash","kana":"ギャロップ","romaji":"gyaroppu","aliases":[],"hint":"Pause for ッ before the next consonant. ギャ · ロ · ッ · プ"},{"id":"dex0079","meaning":"Slowpoke","kana":"ヤドン","romaji":"yadon","aliases":[],"hint":"Give ン its own beat. ヤ · ド · ン"},{"id":"dex0080","meaning":"Slowbro","kana":"ヤドラン","romaji":"yadoran","aliases":[],"hint":"Give ン its own beat. ヤ · ド · ラ · ン"},{"id":"dex0081","meaning":"Magnemite","kana":"コイル","romaji":"koiru","aliases":[],"hint":"Sound it out. コ · イ · ル."},{"id":"dex0082","meaning":"Magneton","kana":"レアコイル","romaji":"reakoiru","aliases":[],"hint":"Sound it out. レ · ア · コ · イ · ル."},{"id":"dex0083","meaning":"Farfetch’d","kana":"カモネギ","romaji":"kamonegi","aliases":[],"hint":"Sound it out. カ · モ · ネ · ギ."},{"id":"dex0084","meaning":"Doduo","kana":"ドードー","romaji":"dōdō","aliases":["doodoo"],"hint":"Hold each long sound marked ー. ド · ー · ド · ー"},{"id":"dex0085","meaning":"Dodrio","kana":"ドードリオ","romaji":"dōdorio","aliases":["doodorio"],"hint":"Hold each long sound marked ー. ド · ー · ド · リ · オ"},{"id":"dex0086","meaning":"Seel","kana":"パウワウ","romaji":"pauwau","aliases":[],"hint":"Sound it out. パ · ウ · ワ · ウ."},{"id":"dex0087","meaning":"Dewgong","kana":"ジュゴン","romaji":"jugon","aliases":[],"hint":"Give ン its own beat. ジュ · ゴ · ン"},{"id":"dex0088","meaning":"Grimer","kana":"ベトベター","romaji":"betobetā","aliases":["betobetaa"],"hint":"Hold each long sound marked ー. ベ · ト · ベ · タ · ー"},{"id":"dex0089","meaning":"Muk","kana":"ベトベトン","romaji":"betobeton","aliases":[],"hint":"Give ン its own beat. ベ · ト · ベ · ト · ン"},{"id":"dex0090","meaning":"Shellder","kana":"シェルダー","romaji":"sherudā","aliases":["sherudaa"],"hint":"Hold each long sound marked ー. シェ · ル · ダ · ー"},{"id":"dex0091","meaning":"Cloyster","kana":"パルシェン","romaji":"parushen","aliases":[],"hint":"Give ン its own beat. パ · ル · シェ · ン"},{"id":"dex0092","meaning":"Gastly","kana":"ゴース","romaji":"gōsu","aliases":["goosu"],"hint":"Hold each long sound marked ー. ゴ · ー · ス"},{"id":"dex0093","meaning":"Haunter","kana":"ゴースト","romaji":"gōsuto","aliases":["goosuto"],"hint":"Hold each long sound marked ー. ゴ · ー · ス · ト"},{"id":"dex0094","meaning":"Gengar","kana":"ゲンガー","romaji":"gengā","aliases":["gengaa"],"hint":"The long vowel belongs to ガ."},{"id":"dex0095","meaning":"Onix","kana":"イワーク","romaji":"iwāku","aliases":["iwaaku"],"hint":"Hold each long sound marked ー. イ · ワ · ー · ク"},{"id":"dex0096","meaning":"Drowzee","kana":"スリープ","romaji":"surīpu","aliases":["suriipu"],"hint":"Hold each long sound marked ー. ス · リ · ー · プ"},{"id":"dex0097","meaning":"Hypno","kana":"スリーパー","romaji":"surīpā","aliases":["suriipaa"],"hint":"Hold each long sound marked ー. ス · リ · ー · パ · ー"},{"id":"dex0098","meaning":"Krabby","kana":"クラブ","romaji":"kurabu","aliases":[],"hint":"Sound it out. ク · ラ · ブ."},{"id":"dex0099","meaning":"Kingler","kana":"キングラー","romaji":"kingurā","aliases":["kinguraa"],"hint":"Hold each long sound marked ー. キ · ン · グ · ラ · ー"},{"id":"dex0100","meaning":"Voltorb","kana":"ビリリダマ","romaji":"biriridama","aliases":[],"hint":"Sound it out. ビ · リ · リ · ダ · マ."},{"id":"dex0101","meaning":"Electrode","kana":"マルマイン","romaji":"marumain","aliases":[],"hint":"Give ン its own beat. マ · ル · マ · イ · ン"},{"id":"dex0102","meaning":"Exeggcute","kana":"タマタマ","romaji":"tamatama","aliases":[],"hint":"Sound it out. タ · マ · タ · マ."},{"id":"dex0103","meaning":"Exeggutor","kana":"ナッシー","romaji":"nasshī","aliases":["nasshii"],"hint":"Pause for ッ before the next consonant. ナ · ッ · シ · ー"},{"id":"dex0104","meaning":"Cubone","kana":"カラカラ","romaji":"karakara","aliases":[],"hint":"Sound it out. カ · ラ · カ · ラ."},{"id":"dex0105","meaning":"Marowak","kana":"ガラガラ","romaji":"garagara","aliases":[],"hint":"Sound it out. ガ · ラ · ガ · ラ."},{"id":"dex0106","meaning":"Hitmonlee","kana":"サワムラー","romaji":"sawamurā","aliases":["sawamuraa"],"hint":"Hold each long sound marked ー. サ · ワ · ム · ラ · ー"},{"id":"dex0107","meaning":"Hitmonchan","kana":"エビワラー","romaji":"ebiwarā","aliases":["ebiwaraa"],"hint":"Hold each long sound marked ー. エ · ビ · ワ · ラ · ー"},{"id":"dex0108","meaning":"Lickitung","kana":"ベロリンガ","romaji":"beroringa","aliases":[],"hint":"Give ン its own beat. ベ · ロ · リ · ン · ガ"},{"id":"dex0109","meaning":"Koffing","kana":"ドガース","romaji":"dogāsu","aliases":["dogaasu"],"hint":"Hold each long sound marked ー. ド · ガ · ー · ス"},{"id":"dex0110","meaning":"Weezing","kana":"マタドガス","romaji":"matadogasu","aliases":[],"hint":"Sound it out. マ · タ · ド · ガ · ス."},{"id":"dex0111","meaning":"Rhyhorn","kana":"サイホーン","romaji":"saihōn","aliases":["saihoon"],"hint":"Hold each long sound marked ー. サ · イ · ホ · ー · ン"},{"id":"dex0112","meaning":"Rhydon","kana":"サイドン","romaji":"saidon","aliases":[],"hint":"Give ン its own beat. サ · イ · ド · ン"},{"id":"dex0113","meaning":"Chansey","kana":"ラッキー","romaji":"rakkī","aliases":["rakkii"],"hint":"Pause for ッ before the next consonant. ラ · ッ · キ · ー"},{"id":"dex0114","meaning":"Tangela","kana":"モンジャラ","romaji":"monjara","aliases":[],"hint":"Give ン its own beat. モ · ン · ジャ · ラ"},{"id":"dex0115","meaning":"Kangaskhan","kana":"ガルーラ","romaji":"garūra","aliases":["garuura"],"hint":"Hold each long sound marked ー. ガ · ル · ー · ラ"},{"id":"dex0116","meaning":"Horsea","kana":"タッツー","romaji":"tattsū","aliases":["tattsuu"],"hint":"Pause for ッ before the next consonant. タ · ッ · ツ · ー"},{"id":"dex0117","meaning":"Seadra","kana":"シードラ","romaji":"shīdora","aliases":["shiidora"],"hint":"Hold each long sound marked ー. シ · ー · ド · ラ"},{"id":"dex0118","meaning":"Goldeen","kana":"トサキント","romaji":"tosakinto","aliases":[],"hint":"Give ン its own beat. ト · サ · キ · ン · ト"},{"id":"dex0119","meaning":"Seaking","kana":"アズマオウ","romaji":"azumaou","aliases":[],"hint":"Sound it out. ア · ズ · マ · オ · ウ."},{"id":"dex0120","meaning":"Staryu","kana":"ヒトデマン","romaji":"hitodeman","aliases":[],"hint":"Give ン its own beat. ヒ · ト · デ · マ · ン"},{"id":"dex0121","meaning":"Starmie","kana":"スターミー","romaji":"sutāmī","aliases":["sutaamii"],"hint":"Hold each long sound marked ー. ス · タ · ー · ミ · ー"},{"id":"dex0122","meaning":"Mr. Mime","kana":"バリヤード","romaji":"bariyādo","aliases":["bariyaado"],"hint":"Hold each long sound marked ー. バ · リ · ヤ · ー · ド"},{"id":"dex0123","meaning":"Scyther","kana":"ストライク","romaji":"sutoraiku","aliases":[],"hint":"Sound it out. ス · ト · ラ · イ · ク."},{"id":"dex0124","meaning":"Jynx","kana":"ルージュラ","romaji":"rūjura","aliases":["ruujura"],"hint":"Hold each long sound marked ー. ル · ー · ジュ · ラ"},{"id":"dex0125","meaning":"Electabuzz","kana":"エレブー","romaji":"erebū","aliases":["erebuu"],"hint":"Hold each long sound marked ー. エ · レ · ブ · ー"},{"id":"dex0126","meaning":"Magmar","kana":"ブーバー","romaji":"būbā","aliases":["buubaa"],"hint":"Hold each long sound marked ー. ブ · ー · バ · ー"},{"id":"dex0127","meaning":"Pinsir","kana":"カイロス","romaji":"kairosu","aliases":[],"hint":"Sound it out. カ · イ · ロ · ス."},{"id":"dex0128","meaning":"Tauros","kana":"ケンタロス","romaji":"kentarosu","aliases":[],"hint":"Give ン its own beat. ケ · ン · タ · ロ · ス"},{"id":"dex0129","meaning":"Magikarp","kana":"コイキング","romaji":"koikingu","aliases":[],"hint":"Keep the final グ as gu."},{"id":"dex0130","meaning":"Gyarados","kana":"ギャラドス","romaji":"gyaradosu","aliases":[],"hint":"Blend the small kana with the sound before it. ギャ · ラ · ド · ス"},{"id":"dex0131","meaning":"Lapras","kana":"ラプラス","romaji":"rapurasu","aliases":[],"hint":"ラ appears twice. The final ス is su."},{"id":"dex0132","meaning":"Ditto","kana":"メタモン","romaji":"metamon","aliases":[],"hint":"Give ン its own beat. メ · タ · モ · ン"},{"id":"dex0133","meaning":"Eevee","kana":"イーブイ","romaji":"ībui","aliases":["iibui"],"hint":"Hold the first イ. The ending is ブ + イ."},{"id":"dex0134","meaning":"Vaporeon","kana":"シャワーズ","romaji":"shawāzu","aliases":["shawaazu"],"hint":"Hold each long sound marked ー. シャ · ワ · ー · ズ"},{"id":"dex0135","meaning":"Jolteon","kana":"サンダース","romaji":"sandāsu","aliases":["sandaasu"],"hint":"Hold each long sound marked ー. サ · ン · ダ · ー · ス"},{"id":"dex0136","meaning":"Flareon","kana":"ブースター","romaji":"būsutā","aliases":["buusutaa"],"hint":"Hold each long sound marked ー. ブ · ー · ス · タ · ー"},{"id":"dex0137","meaning":"Porygon","kana":"ポリゴン","romaji":"porigon","aliases":[],"hint":"Give ン its own beat. ポ · リ · ゴ · ン"},{"id":"dex0138","meaning":"Omanyte","kana":"オムナイト","romaji":"omunaito","aliases":[],"hint":"Sound it out. オ · ム · ナ · イ · ト."},{"id":"dex0139","meaning":"Omastar","kana":"オムスター","romaji":"omusutā","aliases":["omusutaa"],"hint":"Hold each long sound marked ー. オ · ム · ス · タ · ー"},{"id":"dex0140","meaning":"Kabuto","kana":"カブト","romaji":"kabuto","aliases":[],"hint":"Sound it out. カ · ブ · ト."},{"id":"dex0141","meaning":"Kabutops","kana":"カブトプス","romaji":"kabutopusu","aliases":[],"hint":"Sound it out. カ · ブ · ト · プ · ス."},{"id":"dex0142","meaning":"Aerodactyl","kana":"プテラ","romaji":"putera","aliases":[],"hint":"Sound it out. プ · テ · ラ."},{"id":"dex0143","meaning":"Snorlax","kana":"カビゴン","romaji":"kabigon","aliases":[],"hint":"Give ン its own beat. カ · ビ · ゴ · ン"},{"id":"dex0144","meaning":"Articuno","kana":"フリーザー","romaji":"furīzā","aliases":["furiizaa"],"hint":"Hold each long sound marked ー. フ · リ · ー · ザ · ー"},{"id":"dex0145","meaning":"Zapdos","kana":"サンダー","romaji":"sandā","aliases":["sandaa"],"hint":"Hold each long sound marked ー. サ · ン · ダ · ー"},{"id":"dex0146","meaning":"Moltres","kana":"ファイヤー","romaji":"faiyā","aliases":["faiyaa"],"hint":"Hold each long sound marked ー. ファ · イ · ヤ · ー"},{"id":"dex0147","meaning":"Dratini","kana":"ミニリュウ","romaji":"miniryuu","aliases":[],"hint":"Blend the small kana with the sound before it. ミ · ニ · リュ · ウ"},{"id":"dex0148","meaning":"Dragonair","kana":"ハクリュー","romaji":"hakuryū","aliases":["hakuryuu"],"hint":"Hold each long sound marked ー. ハ · ク · リュ · ー"},{"id":"dex0149","meaning":"Dragonite","kana":"カイリュー","romaji":"kairyū","aliases":["kairyuu"],"hint":"Hold each long sound marked ー. カ · イ · リュ · ー"},{"id":"dex0150","meaning":"Mewtwo","kana":"ミュウツー","romaji":"myuutsū","aliases":["myuutsuu"],"hint":"Hold each long sound marked ー. ミュ · ウ · ツ · ー"},{"id":"dex0151","meaning":"Mew","kana":"ミュウ","romaji":"myuu","aliases":[],"hint":"Blend the small kana with the sound before it. ミュ · ウ"}]}]},"template":{"industries":{"survey":{"role":"dataCollection","managedSecondsPerPD":180,"generators":[{"id":"G1","baseRP":10,"cycleSec":5,"cycleRP":5,"managerRP":15,"managerPD":0},{"id":"G2","baseRP":300,"cycleSec":10,"cycleRP":50,"managerRP":150,"managerPD":1},{"id":"G3","baseRP":6000,"cycleSec":15,"cycleRP":600,"managerRP":3000,"managerPD":3},{"id":"G4","baseRP":120000,"cycleSec":30,"cycleRP":9000,"managerRP":60000,"managerPD":6},{"id":"G5","baseRP":2000000,"cycleSec":60,"cycleRP":144000,"managerRP":1000000,"managerPD":10}],"milestones":[{"units":5,"multiplier":2,"awardPD":2},{"units":10,"multiplier":2,"awardPD":3},{"units":25,"multiplier":2,"awardPD":5},{"units":50,"multiplier":3,"awardPD":8},{"units":100,"multiplier":5,"awardPD":13}],"clock":{"introTicks":10,"steadySec":1800},"orders":{"pageThresholdPD":12,"stretchPD":8}},"camp":{"role":"offlineStorage","priceRP":30000,"pricePD":8,"autoRPPerSec":100,"firstSiteRequires":"G3","secondSiteRequires":"G4","offlineCapSec":28800,"managedG5CapSec":86400},"garden":{"role":"focusRow","priceRP":30000,"pricePD":8,"autoRPPerSec":100,"firstSiteRequires":"G3","secondSiteRequires":"G4","rowMultiplier":1.5,"retargetCooldownSec":600},"nursery":{"role":"hatchUnit","priceRP":1000000,"pricePD":12,"autoRPPerSec":750,"requiresManager":"G4","requiresAnySite":["camp","garden"],"hatchSec":3600,"maxTargetUnitsBeforeHatch":24},"lab":{"role":"analyzeFossils","priceRP":30000000,"pricePD":25,"autoRPPerSec":5000,"requiresManager":"G5","requiresSites":["camp","garden","nursery"],"priceInBaseSeconds":7200,"awardPD":12,"cooldownSec":0},"museum":{"role":"bindAtlas","priceRP":125000000,"pricePD":40,"autoRPPerSec":20000,"requiresSite":"lab"}},"pagePD":[120,210,280,370,470]},"regions":[{"id":"R1","label":"Greenbelt","volume":"Habitat Archivist","pages":["Meadow","Wetland","Echo Cave","Canopy","High Ridge"],"rows":["Trail notebook","Camera trap","Acoustic array","Canopy drone","Survey airship"],"dex":["dex0058","dex0059","dex0133","dex0054","dex0010","dex0004","dex0007","dex0037","dex0094","dex0129","dex0131","dex0012","dex0001","dex0002","dex0003","dex0005","dex0006","dex0008","dex0009","dex0011","dex0013","dex0014","dex0015","dex0016","dex0017","dex0018","dex0019","dex0020","dex0021","dex0022","dex0023","dex0024","dex0025","dex0026","dex0027","dex0028","dex0035","dex0036","dex0038","dex0039","dex0040","dex0041","dex0042","dex0043","dex0044","dex0045","dex0046","dex0047","dex0048","dex0049","dex0050","dex0051","dex0052","dex0053","dex0055","dex0056","dex0057","dex0063","dex0064","dex0065","dex0066","dex0067","dex0068","dex0069","dex0070","dex0071","dex0077","dex0078","dex0092","dex0093","dex0123","dex0127","dex0130","dex0134","dex0135","dex0136"],"costScale":1,"yieldScale":1,"startRP":10,"goals":[75,50,35,25,10],"stretch":[100,75,50,40,25],"pageCostPct":100},{"id":"R2","label":"Tideglass Coast","volume":"Tidal Cartographer","pages":["Salt Marsh","Fringing Reef","Kelp Forest","Open Current","Midnight Trench"],"rows":["Tide gauge","Reef camera","Hydrophone","Pelagic glider","Deep-sea buoy"],"dex":["dex0029","dex0032","dex0030","dex0031","dex0033","dex0034","dex0060","dex0061","dex0062","dex0072","dex0073","dex0074","dex0075","dex0076","dex0079","dex0080","dex0081","dex0082","dex0083","dex0084","dex0085","dex0086","dex0087","dex0088","dex0089","dex0090","dex0091","dex0095","dex0096","dex0097","dex0098","dex0099","dex0100","dex0101","dex0102","dex0103","dex0104","dex0105","dex0106","dex0107","dex0108","dex0109","dex0110","dex0111","dex0112","dex0113","dex0114","dex0115","dex0116","dex0117","dex0118","dex0119","dex0120","dex0121","dex0122","dex0124","dex0125","dex0126","dex0128","dex0132","dex0137","dex0138","dex0139","dex0140","dex0141","dex0142","dex0143","dex0144","dex0145","dex0146","dex0147","dex0148","dex0149","dex0150","dex0151"],"costScale":10,"yieldScale":8,"startRP":250,"goals":[85,60,45,30,15],"stretch":[100,80,55,45,25],"pageCostPct":115}],"bonuses":{"focus":{"costKP":3,"multiplier":2,"durationSec":300,"cooldownSec":600},"supplyDrop":{"costKP":1,"baseSeconds":45,"cooldownSec":900},"dataCache":{"costKP":2,"awardPD":2,"cooldownSec":3600},"hatchAssist":{"costKP":2,"reduceSec":900,"maxUsesPerHatch":1},"debrief":{"costKP":4,"minimumAwaySec":60,"restoreSec":7200,"offerSec":600}},"bonusTiers":[{"requires":"lab","focusSec":420,"supplySec":120,"cachePD":5,"hatchSec":1200,"restoreSec":14400,"debriefKP":8},{"requires":"museum","focusSec":540,"supplySec":240,"cachePD":8,"hatchSec":1800,"restoreSec":28800,"debriefKP":16}],"mastery":{"knownStage":2,"masteredStage":3,"goldStage":6,"fullDexBps":2000},"prestige":{"baseGP":5,"stretchRowsPerGP":2,"permitSec":129600,"floorSec":43200,"lessPerMasteredSec":7200,"lessPerGoldSec":3600,"grantOptions":[{"id":"instruments","costGP":4,"stepGP":1,"rpBps":1500},{"id":"archives","costGP":3,"stepGP":1,"discountBps":800},{"id":"solar","costGP":4,"stepGP":1,"offlineBps":900}],"awardStepGP":1}};

                                  
                                                          
                                                               
export const sites       =['camp','garden','nursery','lab','museum'];
export const config=()=>structuredClone(current);
export function regionData(c       ,index=0,discountBps=0){
  const r=c.regions[index];
  if(!r)throw Error('Region unavailable');
  const t=structuredClone(c.template.industries);
  for(const site of sites){t[site].priceRP*=r.costScale;t[site].autoRPPerSec*=r.yieldScale}
  const generators=t.survey.generators.map((g,i)=>({...g,label:r.rows[i],
    cycleRP:g.cycleRP*r.yieldScale,baseRP:g.baseRP*r.costScale,managerRP:g.managerRP*r.costScale}));
  return {...t,survey:{...t.survey,generators,orders:{...t.survey.orders,stretchUnits:r.stretch}},
    museum:{...t.museum,requiresG5Units:r.goals[4],goals:r.goals,
      pagePD:c.template.pagePD.map(p=>Math.ceil(p*r.pageCostPct*(10000-discountBps)/1000000))}};
}
export const UNIT=1_000_000_000_000n; // subunits per RP
export const B=BigInt;
export const sum=(xs         )=>xs.reduce((a,b)=>a+b,0n);
export function requireOk(value        ,reason       )               {
  if(!value)throw Error(reason);
}
const ceil=(n       ,d       )=>(n+d-1n)/d;
function factor(x       )                {
  const [whole,part='']=String(x).split('.');
  return [B(whole+part),10n**B(part.length)];
}
export function prices(base       ,growth       ,cap       ){
  let num=B(base),den=1n;
  const [p,q]=factor(growth), total=[0n];
  for(let n=0;n<cap;n++){
    total.push(total[n]+ceil(num,den));num*=p;den*=q;
  }
  return total;
}
export function fmtRP(raw       ){
  return (raw/UNIT).toString()+((raw%UNIT)?'.'+(raw%UNIT).toString().padStart(12,'0').replace(/0+$/,''):'');
}
                                                                                                                           
                                       
                                                                                                         
export class Station {
  cfg       ;
  ind                              ;
  meta               ;
  now=0; // ms on monotonic elapsed timeline
  raw=0n; lifetime=0n; spent=0n; pd=0n; kp=0n; pdSpent=0n;
  pdIn                      ={clock:0n,milestones:0n,orders:0n,lab:0n,cache:0n};
  paidOrders=new Set        ();
  count         =[]; managed          =[]; manual                =[];
  opened=new Set      ();pages=new Set        (); prices           =[];
  garden=-1; canMove=0; canAnalyze=0; hatchLeft=0; assisted=false;
  focusUntil=0; nextFocus=0; nextSupply=0; nextCache=0;
  reservoir=0; tickMs=0; receipt       ; analyses              =0; creditedMs=0;
  labAt            =null; afterLab            =null; managerAt            =null;
  events         =[];
  constructor(cfg       ,meta     ={}){
    this.cfg=cfg;this.ind=regionData(cfg,meta.region,meta.discountBps);
    const e=cfg.economy;
    this.meta={studyBps:0,grantBps:0,solarBps:0,discountBps:0,region:0,...meta};
    this.raw=B(cfg.regions[this.meta.region].startRP)*UNIT;this.pd=B(e.startPD);this.kp=B(e.startKP);
    this.reservoir=e.offline.reservoirSec*1000;
    for(const g of this.survey.generators){
      this.count.push(0);this.managed.push(false);this.manual.push(null);
      this.prices.push(prices(g.baseRP,e.priceGrowth,e.maxUnitsPerRow));
    }
  }
  get rp(){return this.raw/UNIT}
  get survey(){return this.ind.survey}
  get goals(){return this.ind.museum.goals}
  get bound(){return this.pages.size===this.count.length}
  get tier(){return this.cfg.bonusTiers.filter(t=>this.opened.has(t.requires        )).at(-1)}
  get capMs(){return (!this.opened.has('camp')?this.cfg.economy.baseOfflineSec:this.managed[4]?this.ind.camp.managedG5CapSec:this.ind.camp.offlineCapSec)*1000}
  log(s       ){this.events.push(this.now/1000+'s '+s+' | '+this.rp+' RP '+this.pd+' PD '+this.kp+' KP')}
  mult(i       ){
    return this.survey.milestones.reduce((v,m)=>this.count[i]>=m.units?v*B(m.multiplier):v,1n);
  }
  row(i       ){
    if(!this.managed[i])return 0n;
    const g=this.survey.generators[i];
    const [p,q]=factor(this.garden===i?this.ind.garden.rowMultiplier:1);
    return UNIT*B(this.count[i])*B(g.cycleRP)*this.mult(i)*p/(q*B(g.cycleSec));
  }
  // Station rate excludes permanent account boosts. Lab prices use this rate.
  get rate(){
    return sum(this.count.map((_,i)=>this.row(i)))+sum([...this.opened].map(k=>B(this.ind[k].autoRPPerSec)*UNIT));
  }
  get automated(){
    return this.rate*(10000n+B(this.meta.studyBps)+B(this.meta.grantBps))/10000n;
  }
  gain(raw       ){requireOk(raw>=0n,'Negative grant');this.raw+=raw;this.lifetime+=raw}
  grant(k       ,n       ){this.pd+=B(n);this.pdIn[k]+=B(n)}
  can(r       ,p=0){return r>=0n&&p>=0&&this.rp>=r&&this.pd>=B(p)}
  pay(r       ,p=0){
    requireOk(this.can(r,p),'Unaffordable');
    this.raw-=r*UNIT;this.spent+=r;this.pd-=B(p);this.pdSpent+=B(p);
  }
  cost(i       ,n       ){
    const a=this.count[i],end=a+n;
    requireOk(Number.isInteger(n)&&n>0&&end<=this.cfg.economy.maxUnitsPerRow,'Bad quantity');
    return this.prices[i][end]-this.prices[i][a];
  }
  orders(i       ){
    if(!this.managed[i])return;
    const o=this.survey.orders;
    for(const [kind,threshold,award] of [['page',this.goals[i],o.pageThresholdPD],['stretch',o.stretchUnits[i],o.stretchPD]]         ){
      // A Station's receipts belong to one region. A balance edit must never reissue a paid order.
      const key=this.survey.generators[i].id+'@'+kind;
      if(this.count[i]>=threshold&&!this.paidOrders.has(key)){
        this.paidOrders.add(key);this.grant('orders',award);
      }
    }
  }
          add(i       ,n       ){
    const was=this.count[i];this.count[i]+=n;
    for(const m of this.survey.milestones)if(was<m.units&&this.count[i]>=m.units)this.grant('milestones',m.awardPD);
    this.orders(i);
    if(this.finishedHatch)this.hatchLeft=0;
  }
  buy(i       ,n=1){
    requireOk(i===0||this.managed[i-1]&&this.count[i-1]>=this.cfg.economy.previousRowManagedUnits,'Locked');
    this.pay(this.cost(i,n));this.add(i,n);
    this.log('G'+(i+1)+' to '+this.count[i]);
  }
  launch(i       ){
    requireOk(this.count[i]>0&&!this.managed[i]&&!this.manual[i],'Cannot launch');
    const g=this.survey.generators[i];
    this.manual[i]={end:this.now+1000*g.cycleSec,amount:B(this.count[i])*B(g.cycleRP)*this.mult(i)*UNIT};
  }
  hire(i       ){
    requireOk(!this.managed[i]&&this.count[i]&&!this.manual[i],'Illegal hire');
    const g=this.survey.generators[i];
    this.pay(B(g.managerRP),g.managerPD);this.managed[i]=true;this.orders(i);
    if(this.managed.every(Boolean))this.managerAt=this.now;
    this.log('hire '+g.id);
  }
  ready(k     ){
    const has=(id       )=>this.managed[this.survey.generators.findIndex(g=>g.id===id)];
    const {nursery:n,lab:l,museum:m}=this.ind;
    if(this.opened.has(k))return false;
    if(k==='camp'||k==='garden'){
      const s=this.ind[k];
      return has(this.opened.has(k==='camp'?'garden':'camp')?s.secondSiteRequires:s.firstSiteRequires);
    }
    if(k==='nursery')return has(n.requiresManager)&&n.requiresAnySite.some(t=>this.opened.has(t        ));
    if(k==='lab')return has(l.requiresManager)&&l.requiresSites.every(t=>this.opened.has(t        ));
    return this.opened.has(m.requiresSite        )&&this.count[4]>=m.requiresG5Units;
  }
  open(k     ){
    requireOk(this.ready(k),'Site gate '+k);
    const s=this.ind[k];this.pay(B(s.priceRP),s.pricePD);this.opened.add(k);
    if(k==='nursery'&&!this.finishedHatch)this.hatchLeft=this.ind.nursery.hatchSec*1000;
    if(k==='lab'){this.labAt=this.now;this.afterLab=this.pd}
    this.log('open '+k);
  }
  target(i       ){
    requireOk(this.opened.has('garden')&&this.managed[i]&&this.garden!==i&&this.canMove<=this.now,'Garden');
    this.garden=i;this.canMove=this.now+1000*this.ind.garden.retargetCooldownSec;this.log('garden G'+(i+1));
  }
  get finishedHatch(){
    return this.count.every((n,i)=>this.managed[i]&&n>this.ind.nursery.maxTargetUnitsBeforeHatch);
  }
  eligible(i       ){return this.managed[i]&&this.count[i]<=this.ind.nursery.maxTargetUnitsBeforeHatch}
  hatch(i       ){
    requireOk(this.opened.has('nursery')&&this.hatchLeft===0&&this.eligible(i),'Hatch');
    this.add(i,1);this.assisted=false;
    if(!this.finishedHatch)this.hatchLeft=this.ind.nursery.hatchSec*1000;
    this.log('hatch G'+(i+1));
  }
  get quote(){return ceil(this.rate*B(this.ind.lab.priceInBaseSeconds),UNIT)}
  get maxTrade(){
    const price=this.quote,l=this.ind.lab;
    const legal=this.opened.has('lab')&&this.now>=this.canAnalyze&&price>0n;
    const possible=legal?this.rp/price:0n;
    const count=l.cooldownSec>0&&possible>1n?1n:possible;
    return {price,count,total:price*count,pd:B(l.awardPD)*count};
  }
  tradeMax(confirmed       ,expected       ){
    const offer=this.maxTrade;
    requireOk(offer.count>0n&&offer.price===confirmed&&offer.count===expected,'Lab offer changed. Review the new total.');
    this.exchange(confirmed,expected);
  }
  analyze(confirmed       ){this.exchange(confirmed,1n)}
          exchange(confirmed       ,count       ){
    const l=this.ind.lab;
    requireOk(this.opened.has('lab')&&this.now>=this.canAnalyze&&confirmed===this.quote&&confirmed>0n,'Bad analysis');
    const award=B(l.awardPD)*count, total=B(this.analyses)+count;
    this.pay(confirmed*count);this.pd+=award;this.pdIn.lab+=award;
    this.canAnalyze=this.now+l.cooldownSec*1000;
    this.analyses=total<=B(Number.MAX_SAFE_INTEGER)?Number(total):total;
    this.log(count===1n?'analysis':'analysis ×'+count);
  }
  file(i       ){
    requireOk(this.opened.has('museum')&&!this.pages.has(i)&&this.count[i]>=this.goals[i],'Page gate');
    this.pay(0n,this.ind.museum.pagePD[i]);this.pages.add(i);this.log('page '+(i+1));
  }
          tick(ms       ){
    const {clock,managedSecondsPerPD}=this.survey;
    let t=this.tickMs+ms;
    const n=Math.min(Math.max(0,clock.introTicks-Number(this.pdIn.clock)),Math.floor(t/(1000*managedSecondsPerPD)));
    t-=n*1000*managedSecondsPerPD;
    const period=clock.steadySec*1000;
    this.grant('clock',n+Math.floor(t/period));this.tickMs=t%period;
  }
  // An offline call represents a single durable departure/resume interval.
  settle(end       ,away=false){
    requireOk(Number.isSafeInteger(end),'Bad time');
    if(end<=this.now)return;
    const dt=end-this.now,clockCredit=away?Math.min(dt,this.capMs):dt;
    const credit=away?Math.min(dt,this.cfg.economy.offline.rpCapSec*1000):dt;
    this.creditedMs+=clockCredit;
    const o=this.cfg.economy.offline, rich=away?Math.min(credit,this.reservoir):credit;
    const efficiency=B(Math.min(10000,o.tailBps+this.meta.solarBps));
    const rate=this.automated;
    const payout=(ms       )=>{
      const a=Math.min(ms,rich);
      return rate*(B(a)*10000n+B(ms-a)*efficiency)/10000000n;
    };
    const focusMs=Math.min(credit,Math.max(0,this.focusUntil-this.now));
    const [p,q]=factor(this.cfg.bonuses.focus.multiplier);
    this.gain(payout(credit)+payout(focusMs)*(p-q)/q);
    if(away)this.reservoir-=rich;
    else this.reservoir=Math.min(o.reservoirSec*1000,this.reservoir+credit*o.refillPerForegroundSec);
    if(this.managed.some(Boolean))this.tick(clockCredit);
    if(this.hatchLeft>0)this.hatchLeft=Math.max(0,this.hatchLeft-clockCredit);
    for(const [i,m] of this.manual.entries()){
      if(m&&m.end<=end){this.gain(m.amount);this.manual[i]=null}
    }
    // Restore only the missing fraction within the departure tier. Include any Focus
    // time inside that interval at its original multiplier. Never multiply a receipt.
    const r=this.cfg.bonuses.debrief;
    if(away&&dt>=r.minimumAwaySec*1000&&rate>0n){
      const coveredMs=Math.min(credit,1000*(this.tier?.restoreSec??r.restoreSec));
      const missing=(ms       )=>rate*B(ms)/1000n-payout(ms);
      const amount=missing(coveredMs)+missing(Math.min(focusMs,coveredMs))*(p-q)/q;
      if(amount>0n)this.receipt={id:end,amount,coveredMs,restoredMs:Math.max(0,coveredMs-rich),
        costKP:this.tier?.debriefKP??r.costKP,tierSec:this.tier?.restoreSec??r.restoreSec,expires:end+r.offerSec*1000};
    }
    this.now=end;
    if(away)this.log('return '+credit/1000+'s credited');
  }
  redeem(k                        ,receiptId        ){
    const b=this.cfg.bonuses,cost=B(k==='debrief'&&this.receipt?this.receipt.costKP:b[k].costKP),t=this.tier;
    requireOk(this.kp>=cost&&this.managed.some(Boolean),'KP or manager');
    if(k==='focus'){
      requireOk(this.now>=this.nextFocus&&this.now>=this.focusUntil,'Focus cooldown');
      this.focusUntil=this.now+(t?.focusSec??b.focus.durationSec)*1000;
      this.nextFocus=this.now+1000*b.focus.cooldownSec;
    }else if(k==='debrief'){
      const r=this.receipt;
      requireOk(r&&r.amount>0n&&r.id===receiptId&&this.now<r.expires,'Stale receipt');
      this.gain(r.amount);this.receipt=undefined;
    }else if(k==='dataCache'){
      requireOk(this.now>=this.nextCache,'Cache cooldown');
      this.grant('cache',t?.cachePD??b.dataCache.awardPD);this.nextCache=this.now+b.dataCache.cooldownSec*1000;
    }else if(k==='supplyDrop'){
      requireOk(this.now>=this.nextSupply,'Supply cooldown');
      this.gain(this.automated*B(t?.supplySec??b.supplyDrop.baseSeconds));
      this.nextSupply=this.now+b.supplyDrop.cooldownSec*1000;
    }else{
      requireOk(this.hatchLeft>0&&!this.assisted&&this.count.some((_,i)=>this.eligible(i)),'Assist unavailable');
      this.hatchLeft=Math.max(0,this.hatchLeft-1000*(t?.hatchSec??b.hatchAssist.reduceSec));this.assisted=true;
    }
    this.kp-=cost;this.log(k);
  }
}
