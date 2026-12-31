import { _status, ai, game, get, lib, ui } from "noname";
// character/tw/character.js
var characters = {
	tw_yj_dongzhuo: {
		sex: "male",
		group: "qun",
		hp: 3,
		maxHp: 5,
		skills: [
			"twxiongjin",
			"twzhenbian",
			"baoxi"
		]
	},
	tw_pot_sunchen: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twnigu", "twlulian"],
		dieAudios: ["pot_sunchen"]
	},
	tw_jushou: {
		sex: "male",
		group: "qun",
		hp: 2,
		maxHp: 3,
		hujia: 3,
		skills: ["twjianying", "dcshibei"],
		dieAudios: ["xin_jushou"]
	},
	huan_xiaoqiao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["twshuyin", "twfangyan"],
		names: "桥|null"
	},
	huan_fazheng: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["twanshu", "twtongce"]
	},
	tw_baosanniang: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: [
			"twshuyong",
			"twxushen",
			"twzhennan"
		],
		dieAudios: ["baosanniang"]
	},
	tw_sb_yl_luzhi: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["twsbmingren", "twsbzhenliang"],
		dieAudios: ["sb_yl_luzhi"]
	},
	huan_sunce: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: [
			"twliwu",
			"twsaoting",
			"twjianyan"
		]
	},
	tw_pot_huanjie: {
		sex: "male",
		group: "wei",
		hp: 4,
		hujia: 1,
		skills: ["twpotgongmou", "potzhengshuo"],
		dieAudios: ["pot_huanjie"],
		tempname: ["pot_huanjie"]
	},
	tw_lingju: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: [
			"twjieyuan",
			"twfenxin",
			"twfucheng"
		],
		names: "吕|null",
		dieAudios: ["lingju"]
	},
	tw_sb_xiahoudun: {
		sex: "male",
		group: "wei",
		hp: 4,
		maxHp: 4,
		hujia: 1,
		skills: ["twsbganglie", "twsbqingjian"],
		dieAudios: ["sb_xiahoudun"],
		names: "夏侯|惇"
	},
	tw_shen_guanyu: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["twwushen", "twwuhun"],
		groupInGuozhan: "shu",
		dieAudios: ["shen_guanyu"]
	},
	tw_shen_lvmeng: {
		sex: "male",
		group: "shen",
		hp: 3,
		skills: ["twshelie", "twgongxin"],
		groupInGuozhan: "wu",
		dieAudios: ["shen_lvmeng"]
	},
	tw_huangfusong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: [
			"twtaoluan",
			"twshiji",
			"twzhengjun"
		],
		dieAudios: ["sp_huangfusong"]
	},
	tw_jsrg_wangyun: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["twshelun", "twfayi"],
		img: "image/character/jsrg_wangyun.jpg",
		dieAudios: ["jsrg_wangyun"]
	},
	tw_jsrg_liubei: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twjishan", "jsrgzhenqiao"],
		img: "image/character/jsrg_liubei.jpg",
		dieAudios: ["jsrg_liubei"]
	},
	tw_jsrg_sunjian: {
		sex: "male",
		group: "qun",
		hp: 3,
		maxHp: 4,
		hujia: 1,
		skills: ["jsrgpingtao", "jsrgjuelie"],
		img: "image/character/jsrg_sunjian.jpg",
		dieAudios: ["jsrg_sunjian"]
	},
	tw_jsrg_hejin: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: [
			"jsrgzhaobing",
			"twzhuhuan",
			"jsrgyanhuo"
		],
		img: "image/character/jsrg_hejin.jpg",
		dieAudios: ["jsrg_hejin"]
	},
	tw_jsrg_caocao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twzhenglve", "jsrghuilie"],
		img: "image/character/jsrg_caocao.jpg",
		dieAudios: ["jsrg_caocao"]
	},
	tw_jsrg_huangfusong: {
		sex: "male",
		group: "qun",
		hp: 4,
		names: "皇甫|嵩",
		skills: ["jsrgguanhuo", "twjuxia"],
		img: "image/character/jsrg_huangfusong.jpg",
		dieAudios: ["jsrg_huangfusong"]
	},
	tw_zhenji: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["twbojian", "twjiwei"],
		dieAudios: ["mb_sp_zhenji"]
	},
	tw_zhuzhi: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twanguo"],
		dieAudios: ["xin_zhuzhi"]
	},
	huan_dianwei: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twmiewei", "twmiyong"]
	},
	huan_caopi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["twqianxiong", "twzhengshi"]
	},
	huan_caozhi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["twhanhong", "twhuazhang"]
	},
	tw_zhangyun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twhuiyu", "twbeixing"]
	},
	huan_caochong: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["twfushu", "twxiumu"]
	},
	tw_simashi: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: [
			"baiyi",
			"twjinglve",
			"shanli"
		],
		names: "司马|师",
		groupBorder: "jin",
		dieAudios: ["simashi"]
	},
	tw_sb_caopi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: [
			"twsbxingshang",
			"twsbfangzhu",
			"twsbsongwei"
		],
		isZhugong: true,
		dieAudios: ["sb_caopi"]
	},
	tw_sb_sp_zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["sbhuoji", "twkanpo"],
		names: "诸葛|亮",
		dieAudios: ["sb_sp_zhugeliang"],
		clans: ["琅琊诸葛氏"]
	},
	huan_dingshangwan: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["twshiyi", "twchunhui"]
	},
	huan_huanggai: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twfenxian", "twjuyan"]
	},
	huan_caoang: {
		sex: "male",
		group: "wei",
		hp: 2,
		maxHp: 3,
		skills: ["twchihui", "twfuxi"]
	},
	huan_liufeng: {
		sex: "male",
		group: "shu",
		hp: 4,
		maxHp: 4,
		hujia: 1,
		skills: ["twchenxun"]
	},
	tw_sunluban: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["twzenhui", "xinjiaojin"],
		dieAudios: ["xin_sunluban"]
	},
	tw_mazhong: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["twfuman"],
		dieAudios: ["mazhong"]
	},
	tw_jsp_guanyu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["wusheng", "twdanji"],
		dieAudios: ["jsp_guanyu"],
		tempname: ["jsp_guanyu"]
	},
	tw_fuhuanghou: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["rezhuikong", "xinqiuyuan"],
		dieAudios: ["xin_fuhuanghou"]
	},
	tw_qiaozhou: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["zhiming", "twxingbu"],
		dieAudios: ["qiaozhou"]
	},
	tw_yj_zhanghe: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["zhilve"],
		dieAudios: ["yj_zhanghe"]
	},
	old_jiakui: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["zhongzuo", "wanlan"],
		dieAudios: ["jiakui"]
	},
	huan_luxun: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["twlifeng", "twniwo"],
		clans: ["吴郡陆氏"]
	},
	huan_liushan: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: [
			"twguihan",
			"twrenxian",
			"twyanzuo"
		],
		isZhugong: true
	},
	licuilianzhaoquanding: {
		sex: "double",
		group: "shu",
		hp: 3,
		skills: ["twciyin", "twchenglong"],
		names: "李|翠莲-赵|全定"
	},
	huan_zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		maxHp: 4,
		skills: [
			"twbeiding",
			"twjielv",
			"twhunyou"
		],
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"]
	},
	huan_jiangwei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["twqinghan", "twzhihuan"]
	},
	huan_zhugeguo: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["rexianyuan", "twlingyin"],
		names: "诸葛|果",
		clans: ["琅琊诸葛氏"]
	},
	huan_zhanghe: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twkuiduan"]
	},
	huan_zhaoyun: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["twjiezhan", "twlongjin"]
	},
	huan_daqiao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["twguose", "twliuli"],
		names: "桥|null"
	},
	huan_zhouyu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twdumou", "twhantian"]
	},
	huan_simayi: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twzongquan", "twguimou"],
		names: "司马|懿",
		groupBorder: "ye"
	},
	huan_weiyan: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["twqiji", "twpiankuang"]
	},
	tw_zhugejun: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: [
			"twshouzhu",
			"twdaigui",
			"twcairu"
		],
		names: "诸葛|均",
		clans: ["琅琊诸葛氏"]
	},
	simafu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["xunde", "chenjie"],
		names: "司马|孚",
		groupBorder: "jin"
	},
	tw_yanliang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twduwang", "twylyanshi"]
	},
	tw_wenchou: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twjuexing", "twxiayong"]
	},
	tw_yuantan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twqiaosi", "twbaizu"]
	},
	xia_yuzhenzi: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["twhuajing", "twtianshou"]
	},
	xia_shie: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twdengjian", "twxinshou"]
	},
	xia_shitao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twjieqiu", "twenchou"]
	},
	xia_guanyu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twzhongyi", "twchue"]
	},
	xia_liubei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["twshenyi", "twxinghan"]
	},
	xia_xiahousone: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["twchengxi"],
		names: "夏侯|子萼"
	},
	xia_xiahoudun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twdanlie"],
		names: "夏侯|惇"
	},
	xia_zhangwei: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["twhuzhong", "twfenwang"]
	},
	tw_zhanghong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["twquanqian", "twrouke"]
	},
	tw_zhangzhao: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["twlijian", "twchungang"]
	},
	tw_gongsunfan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twhuiyuan", "twshoushou"],
		names: "公孙|范"
	},
	tw_yangang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twzhiqu", "twxianfeng"]
	},
	xia_xiahouzie: {
		sex: "female",
		group: "qun",
		hp: 3,
		maxHp: 4,
		skills: ["twxuechang", "twduoren"],
		names: "夏侯|紫萼"
	},
	xia_zhaoe: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["twyanshi", "twrenchou"]
	},
	xia_lusu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twkaizeng", "twyangming"]
	},
	xia_dianwei: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twliexi", "twshezhong"]
	},
	tw_bingyuan: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["twbingde", "twqingtao"]
	},
	tw_niufudongxie: {
		sex: "double",
		group: "qun",
		hp: 4,
		skills: [
			"twjuntun",
			"twxiongxi",
			"twxiafeng"
		],
		names: "牛|辅-董|翓"
	},
	tw_jianshuo: {
		sex: "male",
		group: "qun",
		hp: 6,
		skills: ["twkunsi"]
	},
	tw_jiangji: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["twjichou", "twjilun"]
	},
	tw_mateng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: [
			"mashu",
			"twxiongzheng",
			"twluannian"
		],
		isZhugong: true
	},
	tw_baoxin: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twmutao", "twyimou"]
	},
	tw_liufuren: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["twzhuidu", "twshigong"],
		names: "刘|null"
	},
	tw_yufuluo: {
		sex: "male",
		group: "qun",
		hp: 6,
		skills: ["twjiekuang", "twneirao"],
		names: "null|null"
	},
	tw_fengxí: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["twqingkou"]
	},
	tw_zhangji: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["twdingzhen", "twyouye"]
	},
	tw_zhangnan: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["twfenwu"]
	},
	tw_huchuquan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twfupan"],
		names: "null|null"
	},
	tw_liwei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["twjiaohua"]
	},
	tw_yanxiang: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["twkujian", "twruilian"]
	},
	tw_xiahouen: {
		sex: "male",
		group: "wei",
		hp: 5,
		skills: ["twfujian", "twjianwei"],
		names: "夏侯|恩"
	},
	tw_xiahoushang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twtanfeng"],
		names: "夏侯|尚"
	},
	tw_qiaorui: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["twxiawei", "twqiongji"]
	},
	tw_haomeng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twgongge"]
	},
	tw_weixu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twsuizheng", "twtuidao"]
	},
	xia_xushu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twjiange", "twxiawang"]
	},
	xia_wangyue: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twyulong", "twjianming"]
	},
	xia_liyàn: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twzhenhu", "twlvren"]
	},
	xia_tongyuan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twchaofeng", "twchuanshu"]
	},
	tw_zhangning: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["twxingzhui", "twjuchen"]
	},
	tw_yangyi: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["duoduan", "twgongsun"],
		dieAudios: ["yangyi"]
	},
	tw_dengzhi: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["twjimeng", "shuaiyan"],
		dieAudios: ["dengzhi"]
	},
	tw_wangling: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twmibei", "twxingqi"],
		clans: ["太原王氏"],
		dieAudios: ["wangling"]
	},
	tw_zhugeguo: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["twqirang", "twyuhua"],
		names: "诸葛|果",
		dieAudios: ["zhugeguo"],
		clans: ["琅琊诸葛氏"]
	},
	tw_fanchou: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twxingluan"],
		dieAudios: ["fanchou"]
	},
	tw_xujing: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["twboming", "twejian"],
		dieAudios: ["sp_xujing"]
	},
	tw_zhangfei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["new_repaoxiao", "twxuhe"],
		dieAudios: ["re_zhangfei"],
		tempname: ["re_zhangfei"]
	},
	tw_xuezong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["funan", "twjiexun"],
		dieAudios: ["xuezong"]
	},
	tw_xunchen: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: [
			"twweipo",
			"mjchenshi",
			"twmouzhi"
		],
		dieAudios: ["sp_xunchen"],
		clans: ["颍川荀氏"]
	},
	tw_jiangqing: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twshangyi", "twxiangyu"],
		dieAudios: ["sp_jiangqing"]
	},
	tw_guyong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["twgyshenxing", "twbingyi"],
		dieAudios: ["xin_guyong"]
	},
	tw_chendong: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twyilie", "twfenming"],
		names: "陈|武-董|袭",
		dieAudios: ["chendong"]
	},
	tw_handang: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twgongji", "twjiefan"],
		dieAudios: ["handang"]
	},
	tw_jiling: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twshuangren"],
		dieAudios: ["jiling"]
	},
	tw_re_fazheng: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["twxuanhuo", "twenyuan"],
		dieAudios: ["fazheng"]
	},
	tw_madai: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["mashu", "twqianxi"],
		dieAudios: ["old_madai"]
	},
	tw_niujin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twcuorui", "twliewei"],
		dieAudios: ["niujin"]
	},
	tw_guanqiujian: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["twzhengrong", "twhongju"],
		names: "毌丘|俭",
		dieAudios: ["guanqiujian"]
	},
	tw_daxiaoqiao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["twxingwu", "twpingting"],
		tempname: ["daxiaoqiao"],
		names: "桥|null-桥|null",
		dieAudios: ["daxiaoqiao"]
	},
	tw_furong: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["twxuewei", "twliechi"],
		dieAudios: ["furong"]
	},
	tw_yl_luzhi: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["twmingren", "twzhenliang"],
		dieAudios: ["yl_luzhi"]
	},
	tw_liuzhang: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: [
			"jutu",
			"twyaohu",
			"rehuaibi"
		],
		isZhugong: true,
		dieAudios: ["liuzhang"]
	},
	tw_zongyu: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["twzhibian", "twyuyan"],
		dieAudios: ["sp_zongyu"]
	},
	tw_zhouchu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twguoyi", "twchuhai"],
		dieAudios: ["zhouchu"]
	},
	tw_qiaogong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["twyizhu", "twluanchou"],
		names: "桥|null",
		dieAudios: ["qiaogong"]
	},
	tw_feiyi: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["twshengxi", "twkuanji"],
		dieAudios: ["feiyi"]
	},
	tw_bianfuren: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["twwanwei", "twyuejian"],
		names: "卞|null",
		dieAudios: ["sp_bianfuren"]
	},
	tw_chenzhen: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["twmuyue", "twchayi"],
		dieAudios: ["sp_chenzhen"]
	},
	tw_caoxiu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twqianju", "twqingxi"],
		dieAudios: ["xin_caoxiu"]
	},
	tw_sunyi: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twzaoli"],
		dieAudios: ["sunyi"]
	},
	tw_puyangxing: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twzhengjian", "twzhongchi"],
		names: "濮阳|兴"
	},
	tw_tianyu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twzhenxi", "twyangshi"]
	},
	old_quancong: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["zhenshan"]
	},
	tw_wujing: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twfenghan", "twcongji"],
		dieAudios: ["wujing"]
	},
	tw_wangcan: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: [
			"twdianyi",
			"twyingji",
			"twshanghe"
		]
	},
	tw_wangchang: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["twkaiji", "twshepan"],
		clans: ["太原王氏"]
	},
	tw_caozhao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: [
			"twfuzuan",
			"twchongqi",
			"twfeifu"
		]
	},
	tw_guohuai: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twjingce", "yuzhang"],
		dieAudios: ["guohuai"]
	},
	tw_chengpu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twlihuo", "twchunlao"],
		dieAudios: ["chengpu"]
	},
	tw_zhangmancheng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: [
			"twfengji",
			"twyiju",
			"twbudao"
		]
	},
	tw_liuhong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: [
			"twyujue",
			"twgezhi",
			"twfengqi"
		],
		isZhugong: true
	},
	tw_huojun: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["twsidai", "twjieyu"]
	},
	tw_zangba: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twhanyu", "twhengjiang"],
		dieAudios: ["zangba"]
	},
	tw_re_caohong: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twyuanhu", "twjuezhu"],
		dieAudios: ["caohong"]
	},
	tw_mayunlu: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["mashu", "twfengpo"],
		dieAudios: ["mayunlu"]
	},
	tw_hejin: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twmouzhu", "twyanhuo"],
		dieAudios: ["hejin"]
	},
	tw_hucheer: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twshenxing", "twdaoji"],
		dieAudios: ["hucheer"]
	},
	tw_yujin: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["xinzhenjun"]
	},
	tw_fuwan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twmoukui"],
		dieAudios: ["fuwan"]
	},
	tw_zhaoxiang: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: [
			"refanghun",
			"twfuhan",
			"twqueshi"
		],
		dieAudios: ["zhaoxiang"]
	},
	yuejiu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["cuijin"]
	},
	wuban: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["jintao"],
		clans: ["陈留吴氏"]
	},
	duosidawang: {
		sex: "male",
		group: "qun",
		hp: 4,
		maxHp: 5,
		skills: ["equan", "manji"],
		names: "null|null"
	},
	jiachong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["beini", "dingfa"],
		groupBorder: "jin"
	},
	tw_dongzhao: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["twmiaolve", "twyingjia"]
	},
	tw_gexuan: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: [
			"twdanfa",
			"twlingbao",
			"twsidao"
		]
	},
	tw_beimihu: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: [
			"zongkui",
			"guju",
			"baijia",
			"bingzhao"
		],
		isZhugong: true,
		names: "null|null"
	},
	nashime: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: [
			"chijie",
			"waishi",
			"renshe"
		],
		names: "null|null"
	},
	tw_yj_fazheng: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: [
			"cangjia",
			"duohui",
			"yueyuan"
		],
		img: "image/character/yj_fazheng.jpg",
		dieAudios: ["yj_fazheng"]
	},
	tw_xiahouba: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["twyanqin", "twbaobian"],
		names: "夏侯|霸"
	},
	tw_zumao: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twtijin"]
	},
	tw_caoang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twxiaolian"]
	},
	tw_dingfeng: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twqijia", "twzhuchen"]
	},
	tw_caohong: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twhuzhu", "twliancai"]
	},
	tw_maliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["twrangyi", "twbaimei"]
	},
	kaisa: {
		sex: "male",
		group: "western",
		hp: 4,
		skills: ["zhengfu"],
		names: "尤利乌斯|盖乌斯"
	},
	tw_sxrm_huatuo: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twmiehai"],
		img: "image/character/sxrm_huatuo.jpg",
		dieAudios: ["sxrm_huatuo"]
	},
	tw_sxrm_liubei: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twchengbian"],
		img: "image/character/sxrm_liubei.jpg",
		dieAudios: ["sxrm_liubei"]
	},
	tw_sxrm_caocao: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: [
			"twkuxin",
			"twsigu",
			"twkuimu"
		],
		dieAudios: ["sxrm_caocao"]
	},
	tw_sxrm_fuhuanghou: {
		sex: "female",
		group: "qun",
		hp: 3,
		maxHp: 4,
		skills: ["twmitu", "twqianliu"],
		img: "image/character/sxrm_fuhuanghou.jpg",
		dieAudios: ["sxrm_fuhuanghou"]
	}
};
// character/tw/card.js
var cards = {
	dz_mantianguohai: {
		fullskin: true,
		type: "trick",
		enable: true,
		derivation: "tw_dongzhao",
		global: ["dz_mantianguohai"],
		selectTarget: [1, 2],
		filterTarget(card, player, target) {
			return target != player && target.countGainableCards(player, "hej") > 0;
		},
		async content(event, trigger, player) {
			await player.gainPlayerCard(event.target, "hej", true);
		},
		async contentAfter(event, trigger, player) {
			const evtx = event.getParent();
			const targets = event.targets.filter((target) => {
				return target.hasHistory("lose", (evt) => evt.getParent(3).name == "dz_mantianguohai" && evt.getParent(4) == evtx);
			}).sortBySeat();
			while (targets.length && player.countCards("he")) {
				const target = targets.shift();
				if (target.isIn()) await player.chooseToGive(target, "he", true, `交给${get.translation(target)}一张牌`).set("ai", (card) => {
					const { player, target } = get.event();
					if (player.hasSkill("twyingjia") && player.countUsed("dz_mantianguohai") == 1 && card.name == "dz_mantianguohai") return -10;
					return -get.value(card, target);
				});
			}
		},
		ai: {
			order: 6,
			tag: {
				lose: 1,
				loseCard: 1
			},
			result: { target: -.1 }
		}
	},
	gx_lingbaoxianhu: {
		fullskin: true,
		type: "equip",
		subtype: "equip1",
		derivation: "tw_gexuan",
		cardcolor: "heart",
		distance: { attackFrom: -2 },
		ai: { basic: { equipValue: 4.5 } },
		skills: ["gx_lingbaoxianhu"]
	},
	gx_taijifuchen: {
		fullskin: true,
		type: "equip",
		subtype: "equip1",
		derivation: "tw_gexuan",
		cardcolor: "heart",
		distance: { attackFrom: -4 },
		ai: { basic: { equipValue: 4.5 } },
		skills: ["gx_taijifuchen"]
	},
	gx_chongyingshenfu: {
		fullskin: true,
		type: "equip",
		subtype: "equip2",
		derivation: "tw_gexuan",
		cardcolor: "heart",
		ai: { basic: { equipValue: 7 } },
		skills: ["gx_chongyingshenfu"],
		loseDelay: false
	},
	meiyingqiang: {
		fullskin: true,
		type: "equip",
		subtype: "equip1",
		cardimage: "yinyueqiang",
		cardcolor: "diamond",
		derivation: "tw_zhaoxiang",
		distance: { attackFrom: -2 },
		ai: { basic: { equipValue: 4.5 } },
		skills: ["meiyingqiang"]
	}
};
// character/tw/pinyin.js
var pinyins = {
	凯撒: ["Caesar"],
	难升米: ["Nashime"]
};
// character/tw/skill.js
/** @type { importCharacterConfig["skill"] } */
var skills = {
	twxiongjin: {
		audio: "xiongjin",
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return !player.getStorage("twxiongjin_used").includes((event.player === player).toString());
		},
		logTarget: "player",
		prompt2(event, player) {
			const goon = event.player === player;
			return (goon ? "" : "令其") + "摸" + get.cnNumber(Math.min(4, Math.max(1, player.getDamagedHp()))) + "张牌，本回合的弃牌阶段开始时，" + (goon ? "弃置所有非基本牌" : "其弃置所有基本牌");
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const goon = target === player;
			player.addTempSkill("twxiongjin_used", "roundStart");
			player.markAuto("twxiongjin_used", [goon.toString()]);
			player.addTempSkill("twxiongjin_effect");
			player.storage.twxiongjin_effect_target ??= [];
			player.storage.twxiongjin_effect_target.add(target);
			target.markAuto("twxiongjin_effect", [goon ? "nobasic" : "basic"]);
			target.draw(Math.min(4, Math.max(1, player.getDamagedHp())));
			if (target != player) player.addExpose(.2);
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true
			},
			effect: {
				charlotte: true,
				onremove(player, skill) {
					player.storage.twxiongjin_effect_target.forEach((target) => {
						target.unmarkAuto(skill, target.storage[skill]);
					});
					delete player.storage.twxiongjin_effect_target;
				},
				intro: {
					markcount: () => 0,
					content(storage) {
						if (storage.length > 1) return "弃牌阶段开始时，弃置所有牌";
						return "弃牌阶段开始时，弃置所有" + (storage[0] === "basic" ? "基本" : "非基本") + "牌";
					}
				},
				trigger: { global: "phaseDiscardBegin" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const targets = player.storage.twxiongjin_effect_target;
					if (targets?.length) for (const target of targets.sortBySeat()) {
						const storage = target.getStorage("twxiongjin_effect");
						const cards = target.getCards("he", (card) => {
							if (!lib.filter.cardDiscardable(card, target)) return false;
							const type = get.type(card);
							return type === "basic" && storage.includes("basic") || type !== "basic" && storage.includes("nobasic");
						});
						if (cards.length) target.discard(cards);
					}
				}
			}
		}
	},
	twzhenbian: {
		audio: "zhenbian",
		trigger: { global: [
			"loseAfter",
			"cardsDiscardAfter",
			"loseAsyncAfter"
		] },
		filter(event, player) {
			if (event.name.indexOf("lose") === 0) {
				if (event.getlx === false || event.position !== ui.discardPile) return false;
			} else if (event.getParent()?.relatedEvent?.name == "useCard") return false;
			return event.cards.length;
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.cards.some((card) => !player.getStorage("twzhenbian").includes(get.suit(card, false)))) {
				player.markAuto("twzhenbian", trigger.cards.reduce((list, card) => list.add(get.suit(card, false)), []));
				player.storage.twzhenbian.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a));
				player.addTip("twzhenbian", get.translation("twzhenbian") + player.getStorage("twzhenbian").reduce((str, suit) => str + get.translation(suit), ""));
			}
			if (player.getStorage("twzhenbian").length >= 4 && player.maxHp < 8) {
				player.unmarkSkill("twzhenbian");
				await player.gainMaxHp();
				await player.draw();
			}
		},
		intro: {
			content: "已记录花色$",
			onunmark(storage, player) {
				delete player.storage.twzhenbian;
				player.removeTip("twzhenbian");
			}
		},
		mod: { maxHandcardBase: (player) => player.maxHp },
		onremove: (player, skill) => player.removeTip(skill)
	},
	twnigu: {
		audio: "potnigu",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasDiscardableCards(player, "he");
		},
		complexCard: true,
		filterCard(card, player) {
			if (ui.selected.cards?.some((cardx) => get.suit(cardx) == get.suit(card))) return false;
			return lib.filter.cardDiscardable(card, player);
		},
		position: "he",
		check(card) {
			const player = get.player();
			if (player.getCards("h", (card) => !player.hasUseTarget(card) && get.type(card) == "basic").length > 2) return 0;
			if (!player.hasUseTarget(card)) return 114514 - get.value(card, player);
			return 0;
		},
		selectCard: [1, 1e400],
		async content(event, trigger, player) {
			const targets = game.filterPlayer((target) => player.inRange(target));
			player.line(targets);
			const resultMap = await game.chooseAnyOL(targets, get.info(event.name).chooseToGive, [player]).forResult();
			for (const target of targets.sortBySeat()) {
				const result = resultMap.get(target);
				if (result?.bool) await target.give(result.cards, player);
			}
		},
		chooseToGive(player, source, eventId) {
			const next = player.chooseCard({
				prompt: `逆固：是否交给${get.translation(source)}一张牌`,
				position: "he",
				ai(card) {
					const { sourcex, player } = get.event();
					return get.attitude(player, sourcex) > 0 ? sourcex.getUseValue(card) : 0;
				}
			});
			next.set("sourcex", source);
			next.set("id", eventId);
			next.set("_global_waiting", true);
			return next;
		},
		ai: {
			order: 7,
			result: { player: 1 }
		}
	},
	twlulian: {
		audio: "potlulian",
		forced: true,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			const type = get.type2(event.card);
			return player.hasHistory("lose", (evt) => (evt.relatedEvent || evt.getParent()) == event && evt.hs?.length) && !player.hasCards("h", (card) => get.type2(card) == type) && event.targets?.some((target) => {
				return target.getHp() <= player.getHp() || target.countCards("e") <= player.countCards("e");
			});
		},
		async content(event, trigger, player) {
			const { targets } = trigger;
			let bool1 = false, bool2 = false;
			for (const target of targets) {
				if (!bool1 && target.getHp() <= player.getHp()) bool1 = true;
				if (!bool2 && target.countCards("e") <= player.countCards("e")) bool2 = true;
			}
			if (bool1) await game.doAsyncInOrder(targets, async (target) => target.link(true));
			if (bool2) await player.draw();
			if (bool1 && bool2) {
				const result = await player.chooseTarget({
					prompt: "戮连：对一名角色造成1点火焰伤害",
					forced: true,
					ai(target) {
						return get.damageEffect(target, get.player(), get.player(), "fire");
					}
				}).forResult();
				if (result?.targets?.length) {
					const { targets: [target] } = result;
					player.line(target, "fire");
					await target.damage({
						num: 1,
						nature: "fire"
					});
				}
			}
		}
	},
	twjianying: {
		audio: "xinjianying",
		subfrequent: ["draw"],
		enable: "chooseToUse",
		usable: 1,
		filter(event, player) {
			const card = event.twjianying_vcard;
			if (!card) return false;
			const suit = event.twjianying_suit || null;
			return player.hasCard((cardx) => {
				const vcard = get.autoViewAs({
					...card,
					suit,
					cards: [cardx],
					storage: { twjianying: true }
				}, [cardx]);
				return event.filterCard(vcard, player, event);
			}, "hes");
		},
		viewAs(cards, player) {
			const event = get.event();
			const card = event.twjianying_vcard;
			const suit = event.twjianying_suit || null;
			return {
				...card,
				suit,
				storage: { twjianying: true }
			};
		},
		filterCard: true,
		position: "hes",
		check(card) {
			const player = get.player();
			if (get.event().type !== "phase") return 7 - get.value(card);
			return 7 - player.getUseValue(card, null, true);
		},
		async precontent(event, trigger, player) {
			event.getParent().addCount = false;
		},
		prompt(event, player) {
			return "将一张牌当做" + get.translation(event.twjianying_vcard) + (event.twjianying_suit ? "(" + get.translation(event.twjianying_suit) + ")" : "") + "使用";
		},
		onChooseToUse(event) {
			if (!game.online) {
				const player = event.player;
				const last = player.getLastUsed();
				if (last && lib.phaseName.some((phase) => last.getParent(phase) === event.getParent(phase))) {
					const suit = get.suit(last.card, false);
					if (suit != "none") event.set("twjianying_suit", suit);
				}
				const history = player.getAllHistory("useCard");
				if (history.length) for (let num = history.length - 1; num >= 0; num--) {
					const trigger = history[num];
					if (get.type(trigger.card) !== "equip") {
						event.set("twjianying_vcard", {
							name: trigger.card.name,
							nature: trigger.card.nature
						});
						break;
					}
				}
			}
		},
		hiddenCard(player, name) {
			if (!player.hasCards("hes") || player.getStat().skill?.twjianying) return false;
			const history = player.getAllHistory("useCard");
			if (history.length) for (let num = history.length - 1; num >= 0; num--) {
				const trigger = history[num];
				if (get.type(trigger.card) !== "equip") return name === trigger.card.name;
			}
			return false;
		},
		locked: false,
		mod: {
			cardUsable(card, player, num) {
				if (card?.storage?.twjianying) return 1e400;
				const cardx = player.storage.twjianying;
				if (cardx && get.suit(cardx) == get.suit(card, player)) return 1e400;
			},
			targetInRange(card, player) {
				const cardx = player.storage.twjianying;
				if (cardx && get.number(cardx) == get.number(card, player)) return true;
			}
		},
		ai: {
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				if (arg === "respond") return false;
				return lib.skill.twjianying.hiddenCard(player, {
					respondSha: "sha",
					respondShan: "shan"
				}[tag]);
			},
			order(item, player) {
				const event = get.event();
				player = player || event.player;
				if (player.hasCard((card) => {
					return player.getUseValue(card, null, true) > player.getUseValue(event.twjianying_vcard);
				}, "hs")) return 0;
				return get.order(event.twjianying_vcard, player) - .1;
			},
			result: { player: 7 }
		},
		group: ["twjianying_draw", "twjianying_mark"],
		init(player, skill) {
			var history = player.getAllHistory("useCard");
			if (history.length) for (let num = history.length - 1; num >= 0; num--) {
				const trigger = history[num];
				if (num === history.length - 1) {
					if (get.suit(trigger.card, player) !== "none" && typeof get.number(trigger.card, player) === "number") {
						player.setStorage(skill, trigger.card, true);
						game.broadcastAll(function(player, suit, skill) {
							if (player.marks[skill]) player.marks[skill].firstChild.innerHTML = get.translation(suit);
						}, player, get.suit(trigger.card, player), skill);
					} else player.unmarkSkill(skill);
				}
				if (get.type(trigger.card) !== "equip") {
					player.addTip(skill, [skill, {
						name: trigger.card.name,
						nature: trigger.card.nature
					}].map(get.translation).join(" "));
					break;
				}
			}
		},
		onremove(player, skill) {
			player.removeTip(skill);
			delete player.storage[skill];
		},
		intro: {
			markcount(card, player) {
				return get.strNumber(get.number(card, player));
			},
			content(card, player) {
				var suit = get.suit(card, player);
				var num = get.number(card, player);
				var str = "<li>上一张牌的花色：" + get.translation(suit);
				str += "<br><li>上一张牌的点数：" + get.strNumber(num);
				return str;
			},
			onunmark(storage, player, skill) {
				delete player.storage[skill];
			}
		},
		subSkill: {
			draw: {
				audio: "twjianying",
				inherit: "dcjianying"
			},
			mark: {
				charlotte: true,
				trigger: { player: "useCard1" },
				silent: true,
				async content(event, trigger, player) {
					const skill = get.sourceSkillFor(event.name);
					const card = player.storage[skill];
					if (trigger.addCount != false && card && get.suit(card) == get.suit(trigger.card, player)) {
						trigger.addCount = false;
						const stat = player.getStat().card, name = trigger.card.name;
						if (typeof stat[name] === "number") stat[name]--;
					}
					lib.skill[skill].init(player, skill);
				}
			}
		}
	},
	twanshu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer((current) => get.info("twanshu").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return target.hasCards("hej");
		},
		async content(event, trigger, player) {
			const target = event.target;
			if (!target.hasCards("hej")) return;
			let result;
			result = await player.discardPlayerCard({
				prompt: `暗疏：请弃置${get.translation(target)}至多两个区域内的各一张牌`,
				target,
				position: "hej",
				filterButton(button, player) {
					if (!ui.selected.buttons?.length) return true;
					return get.position(button.link) != get.position(ui.selected.buttons[0].link);
				},
				forced: true,
				selectButton: [1, 2]
			}).set("target", target).forResult();
			if (result?.bool && result.links?.length) {
				const cards = result.links;
				await target.modedDiscard({
					cards,
					discarder: player
				});
				result = game.hasPlayer((current) => current != player && current != target) ? await player.chooseTarget({
					prompt: `暗疏：将${get.translation(cards)}交给一名角色`,
					filterTarget(card, player, target) {
						return target != get.event().target;
					},
					forced: true,
					ai(target) {
						return get.attitude(target, get.player());
					}
				}).set("target", target).forResult() : {
					bool: true,
					targets: [player]
				};
				if (result?.bool && result.targets?.length) {
					const targetx = result.targets[0];
					player.line(targetx);
					await targetx.gain({
						cards,
						animate: "giveAuto",
						gaintag: ["twanshu_tag"],
						source: player
					});
					targetx.addSkill("twanshu_tag");
				}
			}
		},
		subSkill: { tag: {
			charlotte: true,
			onremove(player, skill) {
				player.removeGaintag(skill);
			},
			silent: true,
			mod: { cardUsable(card) {
				if (get.number(card) === "unsure" || card.cards?.some((card) => card.hasGaintag("twanshu_tag"))) return 1e400;
			} },
			trigger: { player: ["useCardAfter", "useCard"] },
			filter(event, player, name) {
				const evtx = name == "useCard" ? event : event.getParent();
				if (!player.hasHistory("lose", (evt) => {
					if (evt.getParent(name == "useCard" ? 1 : 2) !== evtx) return false;
					return Object.values(evt.gaintag_map).flat().includes("twanshu_tag");
				})) return false;
				if (name == "useCard") return event.addCount != false && get.is.damageCard(event.card);
				return !get.is.damageCard(event.card);
			},
			async content(event, trigger, player) {
				if (event.triggername == "useCard") {
					trigger.addCount = false;
					const stat = player.getStat().card, name = trigger.card.name;
					if (typeof stat[name] === "number") stat[name]--;
				} else await player.draw();
			}
		} },
		ai: {
			order: 9,
			result: {
				player: 1,
				target(player, target) {
					return get.effect(target, { name: "guohe_copy" }, player, player) > 0;
				}
			}
		}
	},
	twtongce: {
		audio: 2,
		derivation: "twyishi",
		forced: true,
		locked: false,
		trigger: {
			player: "enterGame",
			global: "phaseBefore"
		},
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			await player.addSkills("twyishi");
			const result = await player.chooseTarget({
				prompt: `通策：你可令一名其他角色交给你一张牌并获得${get.poptip("twyishi")}`,
				filterTarget: lib.filter.notMe,
				ai(target) {
					return get.attitude(get.player(), target) > 0;
				}
			}).forResult();
			if (result?.bool && result.targets?.length) {
				const target = result.targets[0];
				player.line(target);
				if (target.hasGainableCards(player, "he")) await target.chooseToGive({
					forced: true,
					position: "he",
					target: player
				});
				await target.addSkills("twyishi");
			}
		}
	},
	twyishi: {
		audio: 2,
		zhuanhuanji: true,
		marktext: "☯",
		mark: true,
		intro: { content(storage, player) {
			if (!storage) return `转换技，每回合限一次，当你的体力值变化后，你可弃置X张牌并回复1点体力（X为你已损失体力值）`;
			return `转换技，每回合限一次，当你的体力值变化后，你可对自己造成1点伤害并摸X+1张牌（X为你已损失体力值）`;
		} },
		trigger: { player: "changeHpAfter" },
		usable: 1,
		filter(event, player) {
			const storage = player.storage.twyishi, num = player.getDamagedHp();
			return storage || player.countDiscardableCards(player, "he") >= num && num > 0;
		},
		async cost(event, trigger, player) {
			const storage = player.storage.twyishi, num = player.getDamagedHp();
			if (!storage) event.result = await player.chooseToDiscard({
				prompt: get.prompt(event.skill),
				prompt2: `弃置${num}张牌并回复1点体力`,
				selectCard: num,
				position: "he",
				ai(card) {
					return 6 - get.value(card);
				},
				chooseonly: true
			}).forResult();
			else event.result = await player.chooseBool({
				prompt: get.prompt(event.skill),
				prompt2: `对自己造成1点伤害并摸已损失体力值+1张牌`,
				ai() {
					const player = get.player();
					return get.damageEffect(player, player, player) + get.effect(player, { name: "draw" }, player, player) * num > 0;
				}
			}).set("num", num + 1).forResult();
		},
		async content(event, trigger, player) {
			const storage = player.storage.twyishi;
			player.changeZhuanhuanji(event.name);
			if (!storage) {
				await player.modedDiscard({ cards: event.cards });
				await player.recover();
			} else {
				await player.damage({
					source: player,
					num: 1
				});
				const num = player.getDamagedHp() + 1;
				await player.draw({ num });
			}
		}
	},
	twshuyin: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			const suit = get.suit(event.card, player);
			return player.getHistory("useCard", (evt) => get.suit(evt.card, player) === suit).indexOf(event) === 0;
		},
		async cost(event, trigger, player) {
			const result = await player.chooseButtonTarget({
				createDialog: ["姝音：你可摸一张牌并选择一项", [[["effect", "你下次使用的牌（装备牌与延时锦囊牌除外）额外结算X次（X为“芳妍”牌包含的花色数-1且至少为1）"], ["gain", "令一名角色将一张牌作为“芳妍”牌置于你的武将牌上"]], "textbutton"]],
				filterTarget(card, player, target) {
					if (!ui.selected.buttons?.length || ui.selected.buttons[0].link == "effect") return target == player;
					return target.hasCards("he");
				},
				selectTarget() {
					if (!ui.selected.buttons?.length || ui.selected.buttons[0].link == "effect") return -1;
					return 1;
				},
				complexSelect: true,
				ai1(button) {
					return 1 + Math.random();
				},
				ai2(target) {
					if (!ui.selected.buttons?.length) return 0;
					if (ui.selected.buttons[0].link == "effect") return 1;
					return -get.attitude(get.player(), target);
				}
			}).forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					cost_data: result.links[0]
				};
				if (result.targets?.length && result.links[0] == "gain") event.result.targets = result.targets;
			}
		},
		async content(event, trigger, player) {
			const { targets, cost_data: link } = event;
			await player.draw();
			if (targets?.length) {
				const target = targets[0];
				if (!target.hasCards("he")) return;
				const result = await target.chooseCard({
					prompt: `将一张牌作为“芳妍”牌置于${get.translation(player)}的武将牌上`,
					position: "he",
					forced: true,
					ai(card) {
						const { player, target } = get.event();
						if (get.attitude(target, player) > 0) return 114514 - get.value(card);
						else if (["tao", "jiu"].includes(card.name)) return 0;
						return 6 - get.value(card);
					}
				}).set("target", player).forResult();
				if (result?.bool && result.cards?.length) await player.addToExpansion({
					cards: result.cards,
					source: target,
					animate: "give",
					gaintag: ["twfangyan"]
				});
			} else player.addSkill(event.name + "_effect");
		},
		init(player, skill) {
			player.addSkill(skill + "_mark");
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_mark");
		},
		subSkill: {
			effect: {
				audio: "twshuyin",
				charlotte: true,
				mark: true,
				intro: { content(storage, player) {
					return `下次使用非装备牌与非延时锦囊牌额外结算${Math.max(1, player.getExpansions("twfangyan").map((cardx) => cardx.suit).unique().length - 1)}次`;
				} },
				forced: true,
				locked: false,
				trigger: { player: "useCard" },
				filter(event, player) {
					return !["equip", "delay"].includes(get.type(event.card));
				},
				async content(event, trigger, player) {
					const num = Math.max(1, player.getExpansions("twfangyan").map((cardx) => cardx.suit).unique().length - 1);
					trigger.effectCount += num;
					player.removeSkill(event.name);
				}
			},
			mark: {
				charlotte: true,
				silent: true,
				popup: false,
				firstDo: true,
				init(player, skill) {
					const history = player.getHistory("useCard");
					if (history.length) {
						player.addTempSkill("twshuyin_used");
						const suits = history.reduce((list, evt) => list.add(get.suit(evt.card, player)), []);
						suits.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a));
						player.setStorage("twshuyin_used", suits);
						player.addTip(skill, `${get.translation(skill)}${suits.map((suit) => get.translation(suit)).join("")}`, "phaseAfter");
					}
				},
				onremove(player, skill) {
					player.removeTip(skill);
					player.removeSkill("twshuyin_used");
				},
				trigger: { player: "useCard" },
				filter(event, player) {
					return !player.getStorage("twshuyin_used").includes(get.suit(event.card, player));
				},
				async content(event, trigger, player) {
					get.info(event.name).init(player, event.name);
				}
			},
			used: {
				charlotte: true,
				onremove: true,
				intro: { content: "本回合已使用：$" }
			}
		}
	},
	twfangyan: {
		audio: 2,
		locked: true,
		trigger: { player: ["changeHpAfter", "phaseJieshuBegin"] },
		filter(event, player) {
			return (event.name == "phaseJieshu" || event.changedHp < 0) && player.hasExpansions("twfangyan");
		},
		async content(event, trigger, player) {
			const cards = player.getExpansions(event.name);
			if (cards?.length) {
				await player.gain({
					cards,
					animate: "gain2"
				});
				await player.draw({ num: cards.length });
			}
		},
		mod: { suit(card, suit) {
			const player = get.owner(card) || get.player();
			if (!player) return;
			let suits = player.getExpansions("twfangyan").map((cardx) => cardx.suit).unique();
			suits = lib.suit.slice().removeArray(suits);
			if (suits.includes(suit)) return "heart";
		} },
		intro: {
			content: "expansion",
			markcount: "expansion"
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) player.loseToDiscardpile(cards);
		},
		ai: { combo: "twshuyin" }
	},
	twshuyong: {
		audio: "xinfu_wuniang",
		trigger: { player: ["useCard", "respond"] },
		filter(event, player) {
			return event.card.name == "sha" && game.hasPlayer((current) => current != player && current.hasCards("hej"));
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget({
				prompt: get.prompt2(event.skill),
				filterTarget(card, player, target) {
					return target.hasGainableCards(player, "hej") && target != player;
				},
				ai(target) {
					return get.effect(target, { name: "shunshou_copy" }, get.player(), get.player());
				}
			}).forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			await player.gainPlayerCard(target, "hej", true);
			if (player.getRoundHistory("gain", (evt) => evt.getParent(2).name == event.name && evt.getParent(2).targets.includes(target)).length > 2) await target.draw();
		}
	},
	twxushen: {
		audio: "xinfu_xushen",
		limited: true,
		skillAnimation: true,
		animationColor: "orange",
		derivation: [
			"twwushen",
			"redangxian",
			"rezhiman"
		],
		trigger: { global: "roundStart" },
		async cost(event, trigger, player) {
			const controls = [...[
				1,
				2,
				3,
				4
			].map((i) => get.cnNumber(i) + "点"), "cancel2"];
			const result = await player.chooseControl({
				controls,
				prompt: "许身：你可以摸至多四张牌并失去等量体力",
				ai() {
					const { controls, player } = get.event();
					if (!player.hasCards("hs", (card) => ["tao", "jiu"].includes(card.name))) return "cancel2";
					const num = game.filterPlayer((target) => get.attitude(target, player) > 0 && target.hasCard((card) => {
						return lib.filter.cardSavable(card, player);
					}, "hs")).reduce((sum, target) => {
						return sum + target.getCards("hs", (card) => lib.filter.cardSavable(card, player)).reduce((sum2, card) => sum2 + (get.tag(card, "recover") || 0), 0);
					}, 0);
					const minHp = player.getHp() + num;
					return minHp <= 1 ? "cancel2" : Math.min(2, Math.max(0, minHp - 1));
				}
			}).forResult();
			if (typeof result?.index == "number" && result.control != "cancel2") event.result = {
				bool: true,
				cost_data: result.index
			};
		},
		async content(event, trigger, player) {
			const num = event.cost_data + 1;
			player.awakenSkill(event.name);
			player.addTempSkill(event.name + "_effect");
			await player.draw({ num });
			await player.loseHp(num);
		},
		enable: "phaseUse",
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("###许身###" + get.skillInfoTranslation("twxushen", null, false));
			},
			chooseControl(event, player) {
				return [...[
					1,
					2,
					3,
					4
				].map((i) => get.cnNumber(i) + "点"), "cancel2"];
			},
			check() {
				const player = get.player();
				const num = game.filterPlayer((target) => get.attitude(target, player) > 0 && target.hasCard((card) => {
					return lib.filter.cardSavable(card, player);
				}, "hs")).reduce((sum, target) => {
					return sum + target.getCards("hs", (card) => lib.filter.cardSavable(card, player)).reduce((sum2, card) => sum2 + (get.tag(card, "recover") || 0), 0);
				}, 0);
				const minHp = player.getHp() + num;
				return minHp <= 1 ? "cancel2" : Math.min(2, Math.max(0, minHp - 1));
			},
			backup(result, player) {
				return {
					audio: "twxushen",
					index: result.index,
					skillAnimation: true,
					animationColor: "orange",
					async content(event, trigger, player) {
						const index = get.info(event.name).index;
						player.awakenSkill(event.name.slice(0, -7));
						player.addTempSkill(event.name.slice(0, -7) + "_effect");
						await player.draw(index + 1);
						await player.loseHp(index + 1);
					}
				};
			},
			prompt(result, player) {
				const num = result.index + 1;
				return `摸${get.cnNumber(num)}张牌并失去等量点体力`;
			}
		},
		ai: {
			order: 10,
			result: { player(player) {
				if (player.hasUnknown() || player.getHp() > 3) return 0;
				const num = game.filterPlayer((target) => get.attitude(target, player) > 0 && target.hasCard((card) => {
					return lib.filter.cardSavable(card, player);
				}, "hs")).reduce((sum, target) => {
					return sum + target.getCards("hs", (card) => lib.filter.cardSavable(card, player)).reduce((sum2, card) => sum2 + (get.tag(card, "recover") || 0), 0);
				}, 0);
				const minHp = player.getHp() + num;
				return num > 0 && minHp > 1 ? 1 : 0;
			} }
		},
		subSkill: {
			backup: {},
			effect: {
				charlotte: true,
				forced: true,
				trigger: { player: "dyingAfter" },
				filter(event, player) {
					const evt = event.getParent(2);
					if (!(["twxushen_backup", "twxushen"].includes(evt.name) && evt.player === player)) return false;
					return game.hasGlobalHistory("changeHp", (evt) => {
						if (evt.player === player) {
							const evt2 = evt.getParent();
							if (evt2.name === "recover") return evt2.getParent("dying") === event && evt2.source?.isIn();
						}
						return false;
					});
				},
				async content(event, trigger, player) {
					let skills = lib.skill.twxushen.derivation.slice();
					let targets = [];
					game.getGlobalHistory("changeHp", (evt) => {
						if (evt.player === player) {
							const evt3 = evt.getParent();
							if (evt3.name === "recover" && evt3.getParent("dying") === trigger && evt3.source?.isIn()) targets.add(evt3.source);
						}
					});
					targets.sortBySeat();
					while (skills.length) {
						const skill = skills.shift();
						const result = await player.chooseTarget().set("createDialog", [`###许身###令一名令你回复过体力的角色获得【${get.translation(skill)}】`, [[skill], "skill"]]).set("filterTarget", (card, player, target) => {
							const { targetx } = get.event();
							return targetx?.includes(target);
						}).set("ai", (target) => {
							const { gainSkill: skill, player } = get.event();
							_status.event.skillRankPlayer = target;
							const num = get.skillRank(skill, "inout") * Math.sign(Math.sign(get.attitude(player, target)) - .5);
							delete _status.event.skillRankPlayer;
							return num;
						}).set("targetx", targets).set("gainSkill", skill).forResult();
						if (result?.bool && result.targets?.length) {
							const [target] = result.targets;
							player.line(target);
							if (target.hasSkill(skill, null, false, false)) await target.draw(3);
							else await target.addSkills(skill);
						}
					}
				}
			}
		}
	},
	twzhennan: {
		audio: "xinfu_zhennan",
		trigger: { global: "useCardToPlayered" },
		filter(event, player) {
			if (!event.isFirstTarget || get.type(event.card) != "trick") return false;
			const hp = Math.max(1, event.player.hp);
			return event.targets?.length > hp && event.targets.includes(player);
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget({
				prompt: get.prompt(event.skill),
				prompt2: "对一名角色造成1点伤害",
				ai(target) {
					return get.damageEffect(target, get.player(), get.player());
				}
			}).forResult();
		},
		async content(event, trigger, player) {
			await event.targets[0].damage();
		}
	},
	twsbmingren: {
		inherit: "nzry_mingren",
		drawNum: 3,
		audio: "sbmingren"
	},
	twsbzhenliang: {
		inherit: "nzry_zhenliang",
		audio: "sbzhenliang",
		drawNum: 2,
		intro: { content(storage, player) {
			if (storage) return "你的回合外，一名角色使用或打出牌结算完成后，若此牌与“任”类别相同，则你可以令至多两名角色各摸两张牌。";
			return "出牌阶段限一次，你可以弃置与攻击范围内的一名角色体力值之差张与“任”颜色相同的牌（至少一张），对其造成1点伤害。";
		} },
		trigger: { global: ["useCardAfter", "respondAfter"] },
		filter(event, player) {
			const cards = player.getExpansions("nzry_mingren");
			if (!cards.length) return false;
			if (event.name === "chooseToUse") {
				if (player.storage.twsbzhenliang || player.hasSkill("twsbzhenliang_used", null, null, false)) return false;
				const color = get.color(cards[0]);
				if (!player.countCards("he", (card) => get.color(card) === color)) return false;
				return game.hasPlayer((current) => {
					return player.inRange(current) && player.countCards("he", (card) => {
						return get.color(card) === color;
					}) >= Math.max(1, Math.abs(player.getHp() - current.getHp()));
				});
			} else {
				if (_status.currentPhase === player || !player.storage.twsbzhenliang) return false;
				return get.type2(event.card) === get.type2(cards[0]);
			}
		},
		selectCard: [1, 1e400],
		complexSelect: true,
		complexCard: true,
		filterTarget(card, player, target) {
			return player.inRange(target) && ui.selected.cards.length === Math.max(1, Math.abs(player.getHp() - target.getHp()));
		},
		prompt: "弃置与攻击范围内的一名角色体力值之差张与“任”颜色相同的牌（至少一张），对其造成1点伤害",
		subSkill: { used: { charlotte: true } }
	},
	twliwu: {
		audio: 4,
		logAudio(event, player) {
			if (player == event.player) {
				if (player.isDamaged()) return ["twliwu2.mp3"];
				return ["twliwu3.mp3"];
			}
			return ["twliwu1.mp3"];
		},
		forced: true,
		trigger: { global: [
			"changeHpAfter",
			"gainMaxHpAfter",
			"loseMaxHpAfter"
		] },
		filter(event, player) {
			return get.info("twguose").damageStatusChanged(event.player, event);
		},
		async content(event, trigger, player) {
			const result = await player.draw().forResult();
			if (result?.cards?.length) {
				if (result.cards.some((card) => get.type(card) == "basic")) {
					player.addTempSkill(event.name + "_dam", "roundStart");
					player.addMark(event.name + "_dam", 1, false);
				}
			}
		},
		subSkill: { dam: {
			audio: "twliwu",
			logAudio: () => ["twliwu4.mp3"],
			charlotte: true,
			onremove: true,
			forced: true,
			locked: false,
			intro: { content: "本轮你下次造成伤害+#" },
			trigger: { source: "damageBegin2" },
			filter(event, player) {
				return player.hasMark("twliwu_dam");
			},
			async content(event, trigger, player) {
				trigger.num += player.countMark(event.name);
				player.removeSkill(event.name);
			}
		} }
	},
	twsaoting: {
		audio: 2,
		logAudio: (index) => typeof index == "number" ? `twsaoting${index}.mp3` : 2,
		zhuanhuanji: true,
		marktext: "☯",
		mark: true,
		intro: { content(storage, player) {
			if (!storage) return `转换技，你可将一张伤害牌当【决斗】使用。若你以此法使用牌指定了已受伤角色为目标，你摸一张牌`;
			return `转换技，你可将一张伤害牌当【酒】使用。若你以此法使用牌指定了已受伤角色为目标，你摸一张牌`;
		} },
		enable: "chooseToUse",
		popup: false,
		filterCard(card) {
			return get.is.damageCard(card);
		},
		filter(event, player) {
			const name = player.storage.twsaoting ? "jiu" : "juedou";
			return player.hasCards("hes", (card) => get.is.damageCard(card)) && event.filterCard(get.autoViewAs({ name }, "unsure"), player, event);
		},
		position: "hes",
		viewAs(cards, player) {
			return { name: player.storage.twsaoting ? "jiu" : "juedou" };
		},
		prompt(event, player) {
			return `你可以将一张伤害牌当做${player.storage.twsaoting ? "【酒】" : "【决斗】"}使用`;
		},
		check(card) {
			return 10 - get.value(card);
		},
		async precontent(event, trigger, player) {
			player.logSkill("twsaoting", null, null, null, [event.result.card.name == "jiu" ? 2 : 1]);
			player.changeZhuanhuanji("twsaoting");
			player.when({ player: "useCard" }).filter((evt) => evt.getParent() == event.getParent()).step(async (event, trigger, player) => {
				if (trigger.targets?.some((target) => target.isDamaged())) await player.draw();
			});
		},
		hiddenCard(player, name) {
			return name == (player.storage.twsaoting ? "jiu" : "juedou") && player.hasCards("hes", (card) => get.is.damageCard(card));
		},
		ai: {
			order(item, player) {
				player ??= get.player();
				return get.order({ name: player.storage.twsaoting ? "jiu" : "juedou" }, player) + .1;
			},
			result: { player: 1 }
		}
	},
	twjianyan: {
		audio: 3,
		logAudio: () => 1,
		derivation: [
			"twhuju",
			"twsuzhen",
			"twdangjiang",
			"twjizhi"
		],
		persevereSkill: true,
		forced: true,
		locked: false,
		trigger: {
			player: "enterGame",
			global: "phaseBefore"
		},
		filter(event, player) {
			return game.hasPlayer((current) => !current.hasSkill("twhuju")) && (event.name != "phase" || game.phaseNumber == 0);
		},
		logTarget(event, player) {
			return game.filterPlayer((current) => !current.hasSkill("twhuju")).sortBySeat();
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			await game.doAsyncInOrder(targets, async (target) => {
				await target.addSkills("twhuju");
			});
		},
		group: "twjianyan_dying",
		subSkill: { dying: {
			audio: "twjianyan",
			logAudio: () => ["twjianyan2.mp3", "twjianyan3.mp3"],
			skillAnimation: true,
			animationColor: "wood",
			trigger: { global: "dying" },
			prompt2(event, player) {
				return "选择任意角色令其失去【虎踞】（可选择0），然后你回复等量体力，获得等量非伤害牌并入幻";
			},
			async content(event, trigger, player) {
				const targetx = game.filterPlayer((current) => current.hasSkill("twhuju"));
				const result = targetx.length ? await player.chooseTarget({
					prompt: "翦魇：选择任意其他角色令其失去【虎踞】，然后你回复等量体力，获得等量非伤害牌并入幻，或点击“取消”直接入幻",
					filterTarget(card, player, target) {
						return target.hasSkill("twhuju");
					},
					selectTarget: [1, 1e400],
					ai(target) {
						const { player, targetx } = get.event();
						if (game.hasPlayer((current) => current.isDying() && current.hasSkill("twhuju"))) return target.isDying() && target.hasSkill("twhuju");
						if (player == targetx && ui.selected.targets.length < 1 - player.hp) return Math.abs(get.attitude(player, target)) + 1;
						return 0;
					}
				}).set("targetx", trigger.player).forResult() : { bool: false };
				if (result?.bool && result.targets?.length) {
					const targets = result.targets.sortBySeat();
					targetx.removeArray(targets);
					await game.doAsyncInOrder(targets, async (target) => {
						await target.removeSkills("twhuju");
					});
					await player.recover(targets.length);
					const cards = [];
					for (let i = 0; i < targets.length; i++) {
						const card = get.cardPile((card) => !get.tag(card, "damage") && !cards.includes(card));
						if (card) cards.push(card);
						else break;
					}
					if (cards.length) await player.gain({
						cards,
						animate: "draw"
					});
				}
				if (targetx.length) await game.doAsyncInOrder(targetx, async (target) => {
					if (!target.storage.twhuju) target.changeZhuanhuanji("twhuju");
				});
				player.changeSkin({ characterName: "huan_sunce" }, "huan_sunce_shadow");
				await player.changeSkills([
					"twsuzhen",
					"twdangjiang",
					"twjizhi"
				], [
					"twliwu",
					"twsaoting",
					"twjianyan"
				]);
			}
		} }
	},
	twhuju: {
		zhuanhuanji: true,
		locked: true,
		marktext: "☯",
		mark: true,
		intro: { content(storage, player) {
			if (!storage) return `锁定技，转换技，你令${get.poptip("twjianyan")}拥有者的手牌上限+1`;
			return `锁定技，转换技，你令${get.poptip("twjizhi")}拥有者的出【杀】次数+1`;
		} },
		global: "twhuju_buff",
		subSkill: { buff: { mod: {
			maxHandcard(player, num) {
				if (player.hasSkill("twjianyan")) return num + game.countPlayer((current) => current.hasSkill("twhuju") && !current.storage.twhuju);
			},
			cardUsable(card, player, num) {
				if (player.hasSkill("twjizhi") && card.name == "sha") return num + game.countPlayer((current) => current.hasSkill("twhuju") && current.storage.twhuju);
			}
		} } }
	},
	twsuzhen: {
		audio: 3,
		logAudio: (index) => typeof index == "number" ? `twsuzhen${index}.mp3` : 2,
		forced: true,
		trigger: { global: [
			"changeHpAfter",
			"gainMaxHpAfter",
			"loseMaxHpAfter"
		] },
		filter(event, player) {
			return get.info("twguose").damageStatusChanged(event.player, event) && event.player.hasCards("he");
		},
		popup: false,
		logTarget: "player",
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.logSkill(event.name, null, null, null, [player == target ? 2 : 1]);
			const result = target == player ? await player.chooseCard({
				forced: true,
				prompt: "肃阵：请展示一张牌",
				position: "he",
				ai(card) {
					if (get.type(card) == "basic") return 1;
					return -get.value(card);
				}
			}).forResult() : await player.gainPlayerCard({
				forced: true,
				position: "he",
				target
			}).forResult();
			if (result?.bool && (result.cards?.length || result.links?.length)) {
				const cards = result.cards ?? result.links;
				if (player == target) await player.showCards(cards, `${get.translation(player)}发动了【${get.translation(event.name)}】`);
				if (cards.some((card) => get.type(card) == "basic")) {
					player.logSkill(event.name, null, null, null, [3]);
					await player.recover();
				}
			}
		}
	},
	twdangjiang: {
		audio: 2,
		enable: "chooseToUse",
		zhuanhuanji: true,
		marktext: "☯",
		mark: true,
		locked: false,
		mod: { targetInRange(card) {
			if (card?.storage?.twdangjiang) return true;
		} },
		intro: { content(storage, player) {
			if (!storage) return `转换技，你可将一张非伤害牌当【无中生有】使用。若你以此法使用牌指定了未受伤角色为目标，你摸一张牌`;
			return `转换技，你可将一张非伤害牌当无距离限制的任意【杀】使用。若你以此法使用牌指定了未受伤角色为目标，你摸一张牌`;
		} },
		filter(event, player) {
			if (!player.hasCards("hes", (card) => !get.tag(card, "damage"))) return false;
			return get.inpileVCardList((info) => {
				if ((player.storage.twdangjiang ? "sha" : "wuzhong") != info[2]) return false;
				return event.filterCard(get.autoViewAs({
					name: info[2],
					nature: info[3],
					storage: { twdangjiang: true }
				}, "unsure"), player, event);
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList((info) => {
					if ((player.storage.twdangjiang ? "sha" : "wuzhong") != info[2]) return false;
					return event.filterCard(get.autoViewAs({
						name: info[2],
						nature: info[3],
						storage: { twdangjiang: true }
					}, "unsure"), player, event);
				});
				return ui.create.dialog("荡疆", [list, "vcard"]);
			},
			check(button) {
				if (_status.event.getParent().type != "phase") return 1;
				return get.player().getUseValue({
					name: button.link[2],
					nature: button.link[3],
					storage: { twdangjiang: true }
				});
			},
			backup(links, player) {
				return {
					filterCard(card) {
						return !get.tag(card, "damage");
					},
					audio: "twdangjiang",
					popname: true,
					check(card) {
						return 10 - get.value(card);
					},
					position: "hse",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						storage: { twdangjiang: true }
					},
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("twdangjiang", null, null, null, [event.result.card.name == "wuzhong" ? 1 : 2]);
						player.changeZhuanhuanji("twdangjiang");
						player.when({ player: "useCard" }).filter((evt) => evt.getParent() == event.getParent()).step(async (event, trigger, player) => {
							if (trigger.targets?.some((target) => !target.isDamaged())) await player.draw();
						});
					}
				};
			},
			prompt(links, player) {
				return "将一张非伤害牌当做" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用";
			}
		},
		hiddenCard(player, name) {
			if (!lib.inpile.includes(name)) return false;
			return name == (player.storage.twdangjiang ? "sha" : "wuzhong") && player.hasCards("hes", (card) => !get.tag(card, "damage"));
		},
		ai: {
			order(item, player) {
				player ??= get.player();
				return get.order({ name: player.storage.twdangjiang ? "sha" : "wuzhong" }, player) + .1;
			},
			result: { player: 1 }
		}
	},
	twjizhi: {
		audio: 2,
		persevereSkill: true,
		trigger: { player: "dying" },
		skillAnimation: true,
		animationColor: "wood",
		derivation: [
			"twhuju",
			"twliwu",
			"twsaoting",
			"twjianyan"
		],
		filter(event, player) {
			return game.hasPlayer((current) => current != player && current.hasSkill("twhuju"));
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget({
				prompt: get.prompt(event.skill),
				prompt2: "选择任意角色令其失去【虎踞】，然后你回复等量体力并获得等量伤害牌，然后你退幻",
				filterTarget(card, player, target) {
					return target.hasSkill("twhuju");
				},
				selectTarget: [1, 1e400],
				ai(target) {
					if (ui.selected.targets.length < 1 - player.hp) return Math.abs(get.attitude(player, target)) + 1;
					return 0;
				}
			}).forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			const targetx = game.filterPlayer((current) => current != player && current.hasSkill("twhuju") && !targets.includes(current)).sortBySeat();
			await game.doAsyncInOrder(targets, async (target) => {
				await target.removeSkills("twhuju");
			});
			await player.recover(targets.length);
			const cards = [];
			for (let i = 0; i < targets.length; i++) {
				const card = get.cardPile((card) => get.tag(card, "damage") && !cards.includes(card));
				if (card) cards.push(card);
				else break;
			}
			if (cards.length) await player.gain({
				cards,
				animate: "draw"
			});
			if (targetx.length) await game.doAsyncInOrder(targetx, async (target) => {
				if (target.storage.twhuju) target.changeZhuanhuanji("twhuju");
			});
			player.changeSkin({ characterName: "huan_sunce" }, "huan_sunce");
			await player.changeSkills([
				"twliwu",
				"twsaoting",
				"twjianyan"
			], [
				"twsuzhen",
				"twdangjiang",
				"twjizhi"
			]);
		}
	},
	twpotgongmou: {
		audio: "potgongmou",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer((target) => {
				if (target == player || target.countCards("h") + player.countCards("h") == 0) return false;
				return true;
			});
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget("你可发动共谋，与1名其他角色交换手牌并获得技能", (card, player, target) => {
				if (target == player || target.countCards("h") + player.countCards("h") == 0) {
					if (target != player) target.prompt("没牌交换", "fire");
					return false;
				}
				return true;
			}).set("ai", (target) => {
				const player = get.player();
				return -get.attitude(player, target) * (target.countCards("h") - player.countCards("h"));
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.swapHandcards(target);
			await player.draw(1);
			await player.addTempSkills(get.info(event.name).derivation[0]);
		},
		derivation: ["qice"],
		ai: { threaten: 3 }
	},
	twjieyuan: {
		audio: ["jieyuan_more.mp3", "jieyuan_less.mp3"],
		logAudio: (event, player, name) => name == "damageBegin2" ? "jieyuan_more.mp3" : "jieyuan_less.mp3",
		trigger: {
			source: "damageBegin2",
			player: "damageBegin4"
		},
		filter(event, player, name) {
			const target = name == "damageBegin4" ? event.source : event.player;
			if (target == player || !target?.isIn() || target.hp < player.hp) return false;
			const position = player.storage.twfenxin_achieve ? "he" : "h";
			if (event.isOnline() || player.storage.twfenxin_achieve) return player.hasCards(position);
			if (name == "damageBegin2") return player.hasCards(position, (card) => {
				return get.color(card) == "black" && lib.filter.canBeDiscarded(card, player, player);
			});
			return player.hasCards(position, (card) => {
				return get.color(card) == "red" && lib.filter.canBeDiscarded(card, player, player);
			});
		},
		async cost(event, trigger, player) {
			const target = event.triggername == "damageBegin4" ? trigger.source : trigger.player;
			event.result = await player.chooseCard({
				prompt: get.prompt(event.skill, target),
				prompt2: lib.dynamicTranslate[event.skill](player, event.skill),
				filterCard(card, player) {
					const color = event.triggername == "damageBegin2" ? "black" : "red";
					if (player.storage.twfenxin_achieve) return player.canRecast(card);
					if (get.color(card, player) != color) return false;
					return lib.filter.canBeDiscarded(card, player, player);
				},
				ai(card) {
					return 6 - get.value(card);
				}
			}).set("position", player.storage.twfenxin_achieve ? "he" : "h").forResult();
			if (event.result?.bool) event.result.targets = [target];
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player[player.storage.twfenxin_achieve ? "recast" : "discard"](cards);
			if (event.triggername == "damageBegin2") trigger.num++;
			else trigger.num--;
		},
		ai: {
			expose: .2,
			threaten: 1.5
		}
	},
	twfenxin: {
		audio: "fenxin",
		derivation: "twjieyuan2",
		dutySkill: true,
		locked: false,
		forced: true,
		mod: { globalFrom(from, to) {
			if (to.hasMark("twfenxin_mark")) return -1e400;
		} },
		trigger: { global: "damageEnd" },
		filter(event, player) {
			return [player].concat(game.findPlayer((current) => current.hasMark("twfenxin_mark"))).includes(event.player);
		},
		async content(event, trigger, player) {
			player.draw({ num: 1 });
		},
		group: [
			"twfenxin_achieve",
			"twfenxin_fail",
			"twfenxin_init"
		],
		subSkill: {
			fail: {
				audio: "fenxin",
				forced: true,
				trigger: { player: "dying" },
				async content(event, trigger, player) {
					player.awakenSkill("twfenxin");
					game.log(player, "使命失败");
					game.countPlayer((current) => current.removeSkill("twfenxin_mark"));
					await player.recoverTo(1);
				}
			},
			achieve: {
				audio: "fenxin",
				forced: true,
				trigger: { global: ["damageAfter", "dieAfter"] },
				skillAnimation: true,
				animationColor: "metal",
				filter(event, player) {
					if (event.name == "die") return event.player.hasMark("twfenxin_mark");
					let num = 0;
					[player].concat(game.findPlayer((current) => current.hasMark("twfenxin_mark"))).forEach((target) => {
						target.checkAllHistory("damage", (evt) => num += evt.num);
					});
					return num > 3;
				},
				async content(event, trigger, player) {
					player.awakenSkill("twfenxin");
					game.log(player, "使命成功");
					player.setStorage("twfenxin_achieve", true, true);
				}
			},
			mark: {
				charlotte: true,
				mark: true,
				marktext: "缘",
				onremove: true,
				intro: {
					name: "焚心",
					content: "道友我看你和我血婆娑有缘啊"
				},
				mod: { globalFrom(from, to) {
					if (to.hasSkill("twfenxin")) return -1e400;
				} }
			},
			init: {
				audio: "fenxin",
				trigger: {
					global: "phaseBefore",
					player: "enterGame"
				},
				filter(event, player) {
					return game.hasPlayer((current) => current != player && !current.hasMark("twfenxin_mark")) && (event.name != "phase" || game.phaseNumber == 0);
				},
				async cost(event, trigger, player) {
					event.result = await player.chooseTarget({
						forced: true,
						prompt: "选择一名其他角色为“结缘”角色",
						filterTarget(card, player, target) {
							return player != target && !target.hasMark("twfenxin_mark");
						},
						ai(target) {
							return get.attitude(get.player(), target);
						}
					}).forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					target.addSkill("twfenxin_mark");
					target.addMark("twfenxin_mark", 1);
					await game.delayx();
				}
			}
		}
	},
	twfucheng: {
		audio: 2,
		trigger: { player: "phaseBegin" },
		forced: true,
		derivation: ["sbwushuang", "sbbiyue"],
		filter(event, player) {
			if (player.hasSkill("sbwushuang") && player.getCards("h").every((card) => get.color(card) == "black")) return false;
			if (player.hasSkill("sbbiyue") && player.getCards("h").every((card) => get.color(card) == "red")) return false;
			return ["red", "black"].some((i) => player.getCards("h").every((card) => get.color(card) == i));
		},
		async content(event, trigger, player) {
			if (player.getCards("h").every((card) => get.color(card) == "red")) player.addSkills("sbbiyue");
			if (player.getCards("h").every((card) => get.color(card) == "black")) player.addSkills("sbwushuang");
		}
	},
	twsbganglie: {
		audio: "sbganglie",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			if (!event.twsbganglie_enabledTargets) return false;
			return game.hasPlayer((current) => {
				return lib.skill.twsbganglie.filterTarget(null, player, current);
			});
		},
		onChooseToUse(event) {
			if (game.online || event.type !== "phase") return;
			const player = event.player;
			const chosen = player.getAllHistory("useSkill", (evt) => evt.skill === "twsbganglie").reduce((list, evt) => {
				if (evt.targets) return list.addArray(evt.targets);
			}, []);
			let targets = player.getAllHistory("damage", (evt) => evt.source && evt.source.isIn()).map((evt) => evt.source).unique();
			targets.removeArray(chosen);
			event.set("twsbganglie_enabledTargets", targets);
		},
		filterTarget(card, player, target) {
			return get.event().twsbganglie_enabledTargets.includes(target);
		},
		selectTarget: [1, 1e400],
		async content(event, trigger, player) {
			await event.target.damage(2);
		},
		ai: {
			order: 6,
			result: { target: -2 }
		}
	},
	twsbqingjian: {
		audio: "sbqingjian",
		trigger: { global: [
			"loseAfter",
			"cardsDiscardAfter",
			"loseAsyncAfter",
			"equipAfter"
		] },
		forced: true,
		locked: false,
		filter(event, player) {
			if (player.getExpansions("twsbqingjian").length >= Math.max(1, player.getHp() + 1)) return false;
			if (event.name !== "cardsDiscard") {
				if (event.position !== ui.discardPile) return false;
				if (!game.hasPlayer((current) => {
					return event.getl(current).cards?.someInD("od");
				})) return false;
			} else {
				const evt = event.getParent();
				if (evt.relatedEvent && evt.relatedEvent.name === "useCard") return false;
			}
			return true;
		},
		group: "twsbqingjian_give",
		async content(event, trigger, player) {
			let cards = trigger.cards.filterInD("od").slice();
			const maxNum = Math.max(1, player.getHp() + 1);
			const myLen = player.getExpansions("twsbqingjian").length, cardsLen = trigger.cards.length;
			const num = Math.min(cardsLen, maxNum - myLen);
			if (num > 0) cards = cards.randomGets(num);
			const next = player.addToExpansion(cards, "gain2");
			next.gaintag.add("twsbqingjian");
			await next;
		},
		marktext: "俭",
		intro: {
			content: "expansion",
			markcount: "expansion"
		},
		subSkill: { give: {
			audio: "sbqingjian",
			trigger: { player: "phaseUseEnd" },
			filter(event, player) {
				return player.getExpansions("twsbqingjian").length > 0;
			},
			async cost(event, trigger, player) {
				if (_status.connectMode) game.broadcastAll(() => {
					_status.noclearcountdown = true;
				});
				const given_map = {}, targets = [], expansions = player.getExpansions("twsbqingjian");
				do {
					const result = expansions.length > 1 ? await player.chooseButtonTarget({
						createDialog: [`清俭：请选择要分配的牌`, expansions],
						selectButton: [1, 1e400],
						filterTarget: true,
						ai1(button) {
							return get.value(button.link);
						},
						canHidden: true,
						complexSelect: true,
						ai2(target) {
							const att = get.attitude(get.player(), target);
							if (get.value(ui.selected.buttons[0]?.link, player, "raw") < 0) return Math.max(.01, 100 - att);
							else if (att > 0) return Math.max(.1, att / Math.sqrt(2 + target.countCards("h")));
							else return Math.max(.01, (100 + att) / 200);
						}
					}).forResult() : await player.chooseTarget(`清俭：是否令一名角色获得${get.translation(expansions)}？`).set("ai", (target) => {
						const att = get.attitude(_status.event.player, target);
						if (_status.event.enemy) return -att;
						else if (att > 0) return att / (1 + target.countCards("h"));
						else return att / 100;
					}).set("enemy", get.value(expansions[0], player, "raw") < 0).forResult();
					if (result?.bool) {
						if (!result.links?.length) result.links = expansions.slice(0);
						expansions.removeArray(result.links);
						let id = result.targets[0]?.playerid;
						if (!given_map[id]) given_map[id] = [];
						given_map[id].addArray(result.links);
						targets.addArray(result.targets);
					} else break;
				} while (expansions.length > 0);
				if (_status.connectMode) game.broadcastAll(() => {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
				event.result = {
					bool: targets.length,
					targets: targets?.sortBySeat(),
					cost_data: given_map
				};
			},
			async content(event, trigger, player) {
				const gain_list = [], given_map = event.cost_data;
				for (const i in given_map) {
					const source = (_status.connectMode ? lib.playerOL : game.playerMap)[i];
					gain_list.push([source, given_map[i]]);
					game.log(source, "获得了", given_map[i]);
				}
				await game.loseAsync({
					gain_list,
					giver: player,
					animate: "gain2"
				}).setContent("gaincardMultiple");
			}
		} }
	},
	twwushen: {
		mod: {
			cardname(card, player, name) {
				if (get.suit(card) == "heart") return "sha";
			},
			cardnature(card, player) {
				if (get.suit(card) == "heart") return false;
			},
			targetInRange(card) {
				if (card.name === "sha") {
					const suit = get.suit(card);
					if (suit === "heart" || suit === "unsure") return true;
				}
			},
			cardUsable(card) {
				if (card.name === "sha") {
					const suit = get.suit(card);
					if (suit === "heart" || suit === "unsure") return 1e400;
				}
			}
		},
		audio: "wushen",
		audioname2: { tw_baosanniang: "wusheng_re_baosanniang" },
		trigger: { player: "useCard2" },
		forced: true,
		filter(event, player) {
			return event.card.name == "sha" && (get.suit(event.card) == "heart" || !player.hasSkill("twwushen_phase", null, null, false));
		},
		logTarget(event, player) {
			if (get.suit(event.card) == "heart") {
				var targets = game.filterPlayer(function(current) {
					return !event.targets.includes(current) && current.hasMark("twwuhun") && lib.filter.targetEnabled(event.card, player, current);
				});
				if (targets.length) return targets.sortBySeat();
			}
			return null;
		},
		async content(event, trigger, player) {
			if (!player.hasSkill("twwushen_phase", null, null, false)) {
				trigger.directHit.addArray(game.players);
				player.addTempSkill("twwushen_phase", [
					"phaseZhunbeiAfter",
					"phaseJudgeAfter",
					"phaseDrawAfter",
					"phaseUseAfter",
					"phaseDiscardAfter",
					"phaseJieshuAfter"
				]);
			}
			if (get.suit(trigger.card) == "heart") {
				if (trigger.addCount !== false) {
					trigger.addCount = false;
					if (player.stat[player.stat.length - 1].card.sha > 0) player.stat[player.stat.length - 1].card.sha--;
				}
				const targets = game.filterPlayer((current) => {
					return !trigger.targets.includes(current) && current.hasMark("twwuhun") && (lib.filter.targetEnabled(trigger.card, player, current) ?? false);
				});
				if (targets.length) {
					trigger.targets.addArray(targets.sortBySeat());
					game.log(targets, "也成为了", trigger.card, "的目标");
				}
			}
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return arg.card.name == "sha" && !player.hasSkill("twwushen_phase", null, null, false);
			}
		},
		subSkill: { phase: { charlotte: true } }
	},
	twwuhun: {
		audio: "wuhun",
		trigger: { player: "die" },
		forceDie: true,
		skillAnimation: true,
		animationColor: "soil",
		locked: true,
		check(event, player) {
			return game.hasPlayer(function(current) {
				return current != player && current.hasMark("twwuhun") && get.attitude(player, current) < 0;
			});
		},
		async content(event, trigger, player) {
			const judge = player.judge((card) => {
				const name = get.name(card, false);
				return name === " tao" || name === "taoyuan" ? -25 : 15;
			});
			judge.set("forceDie", true);
			judge.set("judge2", (result) => result.bool);
			if (!(await judge.forResult())?.bool) return;
			const num = game.countPlayer((current) => current !== player && current.hasMark("twwuhun"));
			if (num === 0) return;
			const next = player.chooseTarget("请选择【武魂】的目标", "选择至少一名拥有“梦魇”标记的角色。令这些角色各自失去X点体力（X为其“梦魇”标记数）", [1, num], true);
			next.set("filterTarget", (card, _player, target) => target !== player && target.hasMark("twwuhun"));
			next.set("forceDie", true);
			next.set("ai", (target) => -get.attitude(get.player(), target));
			const result = await next.forResult();
			if (!result.targets?.length) return;
			const targets = result.targets.sortBySeat();
			player.line(targets);
			for (const target of targets) {
				const num = target.countMark("twwuhun");
				if (num > 0) await target.loseHp(num);
			}
		},
		marktext: "魇",
		intro: {
			name: "梦魇",
			content: "mark",
			onunmark: true
		},
		group: "twwuhun_gain",
		subSkill: { gain: {
			audio: "wuhun",
			trigger: {
				player: "damageEnd",
				source: "damageSource"
			},
			forced: true,
			filter(event, player, name) {
				if (event.player == event.source) return false;
				var target = lib.skill.twwuhun_gain.logTarget(event, player);
				if (!target || !target.isIn()) return false;
				return name == "damageEnd" || target.hasMark("twwuhun");
			},
			logTarget(event, player) {
				if (player == event.player) return event.source;
				return event.player;
			},
			async content(event, trigger, player) {
				lib.skill.twwuhun_gain.logTarget(trigger, player).addMark("twwuhun", player == trigger.source ? 1 : trigger.num);
				await game.delayx();
			}
		} },
		ai: {
			notemp: true,
			maixie_defend: true,
			effect: { target: (card, player, target) => {
				if (!get.tag(card, "damage") || !target.hasFriend()) return;
				let die = [], extra = [null, 0], temp;
				game.filterPlayer((i) => {
					if (!i.hasMark("twwuhun")) return false;
					temp = get.attitude(target, i);
					if (temp < 0) die.push(i);
					else {
						temp = Math.sqrt(temp) * i.countMark("twwuhun");
						if (!extra[0] || temp < extra[1]) extra = [i, temp];
					}
				});
				if (extra[0] && !die.length) die.push(extra[0]);
				if (target.hp + target.hujia > 1 && (!die.length || get.attitude(player, target) <= 0)) die.add(player);
				if (die.length) return [
					1,
					0,
					1,
					die.reduce((num, i) => {
						return num -= 2 * get.sgnAttitude(player, i);
					}, 0)
				];
			} }
		}
	},
	twshelie: {
		audio: "shelie",
		inherit: "shelie",
		prompt2: () => lib.translate.shelie_info,
		group: "twshelie_jingce",
		subSkill: {
			round: { charlotte: true },
			count: {
				charlotte: true,
				onremove: true,
				intro: {
					markcount(storage) {
						return storage.length;
					},
					content: "本回合已使用$花色的牌"
				}
			},
			jingce: {
				audio: "shelie",
				trigger: { player: ["phaseJieshuBegin", "useCard1"] },
				filter(event, player) {
					if (player.hasSkill("twshelie_round") || player != _status.currentPhase) return false;
					var list = [];
					player.getHistory("useCard", function(evt) {
						if (lib.suit.includes(get.suit(evt.card)) && !list.includes(get.suit(evt.card))) list.push(get.suit(evt.card));
					});
					if (list.length) {
						player.addTempSkill("twshelie_count");
						player.storage.twshelie_count = list.sort(function(a, b) {
							return lib.suit.indexOf(b) - lib.suit.indexOf(a);
						});
						player.markSkill("twshelie_count");
						player.syncStorage("twshelie_count");
					}
					return event.name != "useCard" && list.length >= 4;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.addTempSkill("twshelie_round", "roundStart");
					let result;
					if (typeof player.storage.twshelie == "number") result = { index: player.storage.twshelie };
					else result = await player.chooseControl("摸牌阶段", "出牌阶段").set("prompt", "涉猎：请选择要执行的额外阶段").forResult();
					player.setStorage("twshelie", 1 - result.index);
					const evt = trigger.getParent("phase", true, true);
					if (result.index == 0) {
						if (evt?.phaseList) evt.phaseList.splice(evt.num + 1, 0, "phaseDraw|twshelie");
					}
					if (result.index == 1) {
						if (evt?.phaseList) evt.phaseList.splice(evt.num + 1, 0, "phaseUse|twshelie");
					}
				}
			}
		}
	},
	twgongxin: {
		audio: "gongxin",
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(function(current) {
				return current != player && current.countCards("h");
			});
		},
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") > 0;
		},
		usable: 1,
		async content(event, trigger, player) {
			const { target } = event;
			const cards = target.getCards("h");
			const num = cards.reduce(function(arr, card) {
				arr.add(get.suit(card, player));
				return arr;
			}, []).length;
			const result = await player.chooseToMove_new("攻心").set("list", [[get.translation(target) + "的手牌", cards], [["弃置"], ["置于牌堆顶"]]]).set("filterOk", (moved) => {
				return moved[1].slice().concat(moved[2]).length == 1;
			}).set("processAI", (list) => {
				let card = list[0][1].slice().sort((a, b) => {
					return get.value(b) - get.value(a);
				})[0];
				if (!card) return false;
				return [
					list[0][1].slice().remove(card),
					[card],
					[]
				];
			}).forResult();
			if (result.bool) {
				if (result.moved[1].length) await target.modedDiscard(result.moved[1]);
				else {
					await player.showCards(result.moved[2], get.translation(player) + "对" + get.translation(target) + "发动了【攻心】");
					await target.lose(result.moved[2], ui.cardPile, "visible", "insert");
				}
				if (num > target.getCards("h").reduce(function(arr, card) {
					arr.add(get.suit(card, target));
					return arr;
				}, []).length) {
					player.line(target);
					player.addTempSkill("twgongxin3", { player: ["twgongxin3After", "phaseAfter"] });
					player.markAuto("twgongxin3", [target]);
				}
			}
		},
		ai: {
			order: 10,
			expose: .25,
			result: { target(player, target) {
				return -target.countCards("h");
			} }
		}
	},
	twgongxin2: {
		mod: { cardEnabled2(card, player) {
			const color = get.color(card);
			if (color != "unsure" && player.getStorage("twgongxin2").includes(color)) return false;
		} },
		charlotte: true,
		onremove: true,
		intro: { content: "本回合内不能使用或打出$牌" }
	},
	twgongxin3: {
		charlotte: true,
		onremove: true,
		intro: { content: "$不可响应你本回合使用的下一张牌" },
		trigger: { player: "useCard" },
		forced: true,
		popup: false,
		sourceSkill: "twgongxin",
		async content(event, trigger, player) {
			await game.delayx();
			const targets = player.getStorage("twgongxin3");
			player.line(targets, "fire");
			trigger.directHit.addArray(targets);
		}
	},
	twtaoluan: {
		audio: "sptaoluan",
		trigger: { global: "judgeFixing" },
		usable: 1,
		filter(event, player) {
			return event.result && player.countDiscardableCards(player, "he", (card) => get.suit(card) == event.result.suit) > 0;
		},
		async cost(event, trigger, player) {
			const suit = trigger.result.suit;
			event.result = await player.chooseToDiscard({
				prompt: get.prompt(event.skill),
				prompt2: `你可以弃置一张${get.translation(suit)}牌以中止此判定。`,
				chooseonly: true,
				position: "he",
				ai(card) {
					if (get.event().goon) return 6 - get.value(card);
					return 0;
				},
				filterCard(card, player) {
					return get.suit(card) == get.event().suit;
				}
			}).set("suit", suit).set("goon", trigger.result.judge * get.attitude(player, trigger.player) <= 0).forResult();
		},
		async content(event, trigger, player) {
			await player.discard({ cards: event.cards });
			let evt = trigger.getParent();
			if (evt.name === "phaseJudge") evt.excluded = true;
			else {
				const stopevt = (ev) => {
					ev.finish();
					ev._triggered = null;
				};
				stopevt(evt);
				if (evt.name.startsWith("pre_")) stopevt(evt.getParent());
				trigger.next = trigger.next.filter((next) => next.name !== "judgeCallback");
				const cards = game.getGlobalHistory("cardMove", (e) => e.getParent(2) === evt).flatMap((e) => e.cards).filter((card) => get.position(card, true) === "o");
				trigger.orderingCards.addArray(cards);
			}
		}
	},
	twshiji: {
		group: "twshiji_gain",
		audio: "spshiji",
		trigger: { player: ["phaseZhunbeiBegin"] },
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const cards = [];
			for (let suit of lib.suit.slice().randomSort()) {
				const card = get.cardPile((card) => get.suit(card) == suit);
				if (card) cards.push(card);
				if (cards.length >= 2) break;
			}
			if (cards.length) await player.gain({
				cards,
				animate: "gain2"
			});
			const result2 = await player.chooseToDiscard({
				prompt: `势击：你可以弃置一张牌，然后与弃置牌花色相同的牌于本回合内被展示后，你摸一张牌。`,
				position: "he",
				ai(card) {
					return 6 - get.value(card);
				}
			}).forResult();
			if (result2?.bool && result2?.cards?.length) {
				const skill = `${event.name}_draw`;
				player.addTempSkill(skill);
				player.markAuto(skill, get.suit(result2.cards[0]));
			}
		},
		subSkill: {
			draw: {
				audio: "twshiji",
				trigger: { global: "showCardsAfter" },
				onremove: true,
				charlotte: true,
				forced: true,
				filter(event, player) {
					return event.cards?.some((card) => player.getStorage("twshiji_draw").includes(get.suit(card)));
				},
				async content(event, trigger, player) {
					const num = trigger.cards.map((card) => get.suit(card)).unique().filter((i) => player.getStorage(event.name).includes(i)).length;
					await player.draw({ num });
				}
			},
			gain: {
				audio: "twshiji",
				getcard(event, player) {
					const { card } = event;
					if (get.name(card) != "huogong") return [];
					const evt = event.getParent((evt) => evt.card == card && evt.name == "huogong" && evt.target == event.player, true);
					if (!evt) return [];
					return (evt.showResult?.cards)?.filter((card) => ["h", "e"].includes(get.position(card)) && get.owner(card) == evt.target && lib.filter.canBeDiscarded(card, player, evt.target));
				},
				trigger: { source: "damageSource" },
				prompt2(event, player) {
					return `是否弃置${get.translation(get.info("twshiji_gain").getcard(event, player))}？`;
				},
				filter(event, player) {
					if (!event.card) return false;
					return get.info("twshiji_gain").getcard(event, player)?.length;
				},
				check(event, player) {
					return get.attitude(player, event.player) < 0;
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const cards = get.info("twshiji_gain").getcard(trigger, player);
					await event.targets[0].modedDiscard({
						cards,
						discarder: player
					});
				}
			}
		}
	},
	twzhengjun: {
		audio: ["spzhengjun1.mp3", "spzhengjun2.mp3"],
		trigger: { global: [
			"loseAfter",
			"equipAfter",
			"addJudgeAfter",
			"gainAfter",
			"loseAsyncAfter",
			"addToExpansionAfter"
		] },
		filter(event, player) {
			const evt = event.relatedEvent || event.getParent();
			return (event?.getl(player))?.hs?.length && !["useCard", "respond"].includes(evt?.name);
		},
		async cost(event, trigger, player) {
			const num = player.maxHp - player.countCards("h");
			const result = await player.chooseControl({
				prompt: get.prompt2(event.skill),
				controls: [
					"获得【火攻】",
					`摸${num >= 0 ? num : 0}张牌`,
					"cancel2"
				],
				ai() {
					const player = get.player();
					if (player.maxHp - player.countCards("h") > 2) return 1;
					return 0;
				}
			}).forResult();
			event.result = {
				bool: result.control != "cancel2",
				cost_data: result.index
			};
		},
		async content(event, trigger, player) {
			if (event.cost_data == 0) {
				const card = get.cardPile((card) => get.name(card) == "huogong");
				if (card) await player.gain({
					cards: [card],
					animate: "gain2"
				});
				else player.chat("牌喵？");
			} else if (player.maxHp - player.countCards("h") > 0) await player.drawTo(player.maxHp);
			const check = (evt) => evt.getParent().name == event.name || evt.getParent().name == "draw" && evt.getParent(2).name == event.name;
			if (player.getRoundHistory("gain", (evt) => check(evt) && evt.cards.length > 0).flatMap((evt) => evt.cards).length >= 2) player.tempBanSkill(event.name, "roundStart");
		}
	},
	twshelun: {
		audio: "jsrgshelun",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") && game.hasPlayer((current) => current != player && player.inRange(current));
		},
		filterTarget(card, player, target) {
			return player != target && player.inRange(target);
		},
		multitarget: true,
		multiline: true,
		selectTarget: [1, 2],
		async content(event, trigger, player) {
			const { targets: targetsx } = event;
			const num = player.countCards("h"), targets = game.filterPlayer((target) => {
				return target.countCards("h") <= num && !targetsx.includes(target);
			});
			if (!targets?.length) return;
			await player.chooseToDebate(targets).set("callback", async function(event, trigger, player) {
				const result = event.debateResult;
				if (result.bool && result.opinion) {
					const opinion = result.opinion;
					const targets = event.getParent().targetsx;
					if (opinion && ["red", "black"].includes(opinion)) {
						player.logSkill("twshelun", targets, null, null, [opinion == "red" ? 3 : 4]);
						if (opinion == "red") await game.doAsyncInOrder(targets, async (target) => player.discardPlayerCard(target, "he", true, 2));
						else await game.doAsyncInOrder(targets, async (target) => target.damage());
					}
				}
			}).set("ai", (card) => {
				const player = get.player();
				const targets = get.event().getParent(2).targetsx;
				const color = player == _status.event.source || targets.reduce((sum, target) => sum + get.damageEffect(target, player, player), 0) > 0 ? "black" : "red";
				let val = 5 - get.value(card);
				if (get.color(card) == color) val += 10;
				return val;
			}).set("aiCard", (target) => {
				const targets = get.event().getParent(2).targetsx;
				const color = target == _status.event.source || targets.reduce((sum, target) => sum + get.damageEffect(target, player, player), 0) > 0 ? "black" : "red";
				let hs = target.getCards("h", { color });
				if (!hs.length) hs = target.getCards("h");
				return {
					bool: true,
					cards: [hs.randomGet()]
				};
			}).set("targetsx", targetsx);
		},
		ai: {
			order: 8,
			expose: .2,
			result: { target: -1 }
		}
	},
	twfayi: {
		audio: "jsrgfayi",
		trigger: { global: "chooseToDebateAfter" },
		filter(event, player) {
			if (!event.targets.includes(player)) return false;
			if (event.red.map((i) => i[0]).includes(player)) return event.black.length;
			if (event.black.map((i) => i[0]).includes(player)) return event.red.length;
			return false;
		},
		async cost(event, trigger, player) {
			let targets = [];
			if (trigger.red.map((i) => i[0]).includes(player)) targets = trigger.black;
			if (trigger.black.map((i) => i[0]).includes(player)) targets = trigger.red;
			event.result = await player.chooseTarget(get.prompt2(event.skill), [1, 2], (card, player, target) => {
				return _status.event.targets.includes(target);
			}).set("targets", targets.map((i) => i[0])).set("ai", (target) => {
				const player = _status.event.player;
				return get.damageEffect(target, player, player);
			}).forResult();
		},
		async content(event, trigger, player) {
			const func = async (target) => await target.damage();
			await game.doAsyncInOrder(event.targets, func);
		}
	},
	twjishan: {
		audio: "jsrgjishan",
		trigger: {
			source: "damageSource",
			global: "damageBegin4"
		},
		filter(event, player, name) {
			if (player.getStorage("twjishan_used").includes(name)) return false;
			if (name == "damageBegin4") return player.hp > 0;
			return game.hasPlayer((current) => current.isMinHp() && player.getStorage("twjishan").includes(current) && current.isDamaged());
		},
		async cost(event, trigger, player) {
			const { triggername, skill } = event, { player: target } = trigger;
			if (triggername == "damageBegin4") event.result = {
				bool: (await player.chooseBool(get.prompt(skill, target), "失去2点体力并防止此伤害，然后你与其各摸一张牌").set("choice", get.info(skill).check(trigger, player)).forResult())?.bool,
				targets: [target]
			};
			else event.result = await player.chooseTarget(get.prompt(skill), "令一名体力值最小且你对其发动过〖积善①〗的角色回复1点体力", (card, player, target) => {
				return target.isMinHp() && player.getStorage("twjishan").includes(target) && target.isDamaged();
			}).set("ai", (target) => {
				const player = get.player();
				return get.recoverEffect(target, player, player);
			}).forResult();
		},
		async content(event, trigger, player) {
			const { triggername, name, targets: [target] } = event;
			player.addTempSkill(name + "_used");
			player.markAuto(name + "_used", [triggername]);
			if (triggername == "damageBegin4") {
				player.markAuto(name, [target]);
				trigger.cancel();
				await player.loseHp(2);
				await game.asyncDraw([player, target].sortBySeat(_status.currentPhase));
			} else await target.recover();
		},
		onremove: true,
		check(event, player) {
			return get.damageEffect(event.player, event.source, _status.event.player, event.nature) * event.num < get.effect(player, { name: "losehp" }, player, _status.event.player) * 1.5 + get.effect(player, { name: "draw" }, player, _status.event.player) + get.effect(event.player, { name: "draw" }, player, _status.event.player) / 2;
		},
		logAudio(event, player, name) {
			if (name == "damageBegin4") return 2;
			return ["jsrgjishan3.mp3", "jsrgjishan4.mp3"];
		},
		intro: { content: "已帮助$抵挡过伤害" },
		ai: { expose: .2 },
		subSkill: { used: {
			charlotte: true,
			onremove: true
		} }
	},
	twzhuhuan: {
		audio: "jsrgzhuhuan",
		inherit: "jsrgzhuhuan",
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget(get.prompt2(event.skill), lib.filter.notMe).set("ai", (target) => {
				const player = get.player();
				const num = player.countCards("h", "sha") + 1;
				const eff3 = get.damageEffect(target, target, player) + get.effect(target, { name: "guohe_copy2" }, target, player) * Math.min(num, target.countDiscardableCards(target, "he"));
				if (player.isHealthy()) return eff3;
				const eff1 = [0, get.damageEffect(target, target, target) + get.effect(target, { name: "guohe_copy2" }, target, target) * Math.min(num, target.countDiscardableCards(target, "he"))];
				const eff2 = [1, get.recoverEffect(player, player, target) + get.effect(player, { name: "draw" }, player, target) * num];
				return [eff3, get.recoverEffect(player, player, player) + get.effect(player, { name: "draw" }, player, player) * num][eff1[1] > eff2[1] ? 0 : 1];
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.showHandcards();
			const hs = player.getCards("h", "sha");
			await player.discard(hs);
			const num = hs.length + 1;
			if ((player.isDamaged() ? await target.chooseControl().set("choiceList", [`受到1点伤害，然后弃置${get.cnNumber(num)}张牌`, `令${get.translation(player)}回复1点体力，然后${get.translation(player)}摸${get.cnNumber(num)}张牌`]).set("ai", () => {
				const num = get.event().num;
				const { targets: [target], player } = get.event().getParent();
				return get.damageEffect(target, target, target) + get.effect(target, { name: "guohe_copy2" }, target, target) * Math.min(num, target.countDiscardableCards(target, "he")) > get.recoverEffect(player, player, target) + get.effect(player, { name: "draw" }, player, target) * num ? 0 : 1;
			}).set("num", num).forResult() : { index: 0 }).index === 0) {
				await target.damage();
				await target.chooseToDiscard("he", num, true);
			} else {
				await player.recover();
				await player.draw(num);
			}
		}
	},
	twzhenglve: {
		audio: "jsrgzhenglve",
		inherit: "jsrgzhenglve",
		filter(event, player) {
			return !game.hasPlayer((current) => {
				let history = current.actionHistory;
				for (let num = history.length - 1; num >= 0; num--) {
					if (history[num].isRound) break;
					if (history[num].isSkipped) continue;
					return true;
				}
				return false;
			});
		},
		prompt2(event, player) {
			const num = Math.min(event.player.hasHistory("sourceDamage") ? 1 : 2, game.countPlayer((current) => !current.hasMark("jsrgzhenglve_mark")));
			let str = `你可以摸两张牌`;
			if (num) str += `并令${get.cnNumber(num)}名角色获得“猎”标记`;
			return str;
		},
		drawNum: 2,
		group: [
			"twzhenglve_damage",
			"twzhenglve2",
			"twzhenglve4"
		],
		mod: { targetInRange(card, player, target) {
			if (target.hasMark("jsrgzhenglve_mark")) return true;
		} },
		init(player, skill) {
			const evt = _status.event.getParent("phaseUse");
			if (evt.player === player && player.hasHistory("useCard", (evtx) => evtx.getParent("phaseUse") === evt)) player.addTempSkill(`${skill}3`, "phaseUseAfter");
		}
	},
	twzhenglve2: {
		audio: "jsrgzhenglve",
		sourceSkill: "twzhenglve",
		trigger: { player: "useCard" },
		filter(event, player) {
			return event.addCount !== false && event._twzhenglve;
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			trigger.addCount = false;
			const stat = player.getStat().card;
			const name = trigger.card.name;
			if (typeof stat[name] == "number") stat[name]--;
			game.log(trigger.card, "不计入次数");
		},
		mod: { cardUsableTarget(card, player, target) {
			if (player.isPhaseUsing() && !player.hasSkill("twzhenglve3") && target.hasMark("jsrgzhenglve_mark")) return true;
		} }
	},
	twzhenglve3: { charlotte: true },
	twzhenglve4: {
		charlotte: true,
		sourceSkill: "twzhenglve",
		trigger: { player: "useCard1" },
		filter(event, player) {
			return event.isPhaseUsing(player) && !player.hasSkill("twzhenglve3");
		},
		silent: true,
		async content(event, trigger, player) {
			player.addTempSkill("twzhenglve3", "phaseUseAfter");
			if (trigger.targets?.some((i) => i.hasMark("jsrgzhenglve_mark"))) trigger._twzhenglve = true;
		}
	},
	twguanhuo: {
		audio: "jsrgguanhuo",
		enable: "phaseUse",
		viewAs: {
			name: "huogong",
			isCard: true,
			storage: { twguanhuo: true }
		},
		async precontent(event, trigger, player) {
			player.addTempSkill("twguanhuo_effect");
		},
		filterCard: () => false,
		selectCard: -1,
		prompt: "视为使用一张【火攻】",
		ai: {
			order(item, player) {
				return get.order({ name: "huogong" }) + .01;
			},
			effect: { player(card, player) {
				if (_status.event.getParent().skill == "twguanhuo" && player.getHistory("useSkill", (evt) => {
					return evt.skill == "twguanhuo" && evt.event.getParent("phaseUse") === _status.event.getParent("phaseUse");
				}).length == 1) return "zeroplayertarget";
				if (_status.event.type == "phase" && _status.event.skill == "twguanhuo" && player.getHistory("useSkill", (evt) => {
					return evt.skill == "twguanhuo" && evt.event.getParent("phaseUse") === _status.event.getParent("phaseUse");
				}).length > 1 && player.countCards("h") <= 3) return [0, 0];
			} }
		},
		group: "twguanhuo_draw",
		subSkill: {
			draw: {
				audio: "jsrgguanhuo",
				trigger: { player: "useCard" },
				filter(event, player) {
					return event.card.name === "huogong";
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					await player.draw();
				}
			},
			effect: {
				charlotte: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return event.card?.storage?.twguanhuo && !game.hasPlayer2((current) => current.hasHistory("damage", (evt) => evt.card == event.card));
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					if (player.getHistory("useSkill", (evt) => {
						return evt.skill == "twguanhuo" && evt.event.getParent("phaseUse") === trigger.getParent("phaseUse");
					}).length == 1) {
						player.addTempSkill("twguanhuo_ex", "phaseUseAfter");
						player.addMark("twguanhuo_ex", 1, false);
						trigger.targets.forEach((i) => i.removeSkill("huogong2"));
					} else await player.removeSkills("twguanhuo");
				}
			},
			ex: {
				charlotte: true,
				onremove: true,
				intro: { content: "你使用【火攻】造成的伤害+#" },
				trigger: { source: "damageBegin1" },
				filter(event, player) {
					return event.card?.name == "huogong" && event.getParent().type == "card";
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.num += player.countMark("twguanhuo_ex");
				}
			}
		}
	},
	twjuxia: {
		audio: "jsrgjuxia",
		trigger: {
			player: "phaseZhunbeiBegin",
			target: "useCardToTargeted"
		},
		filter(event, player) {
			if (event.name === "phaseZhunbei") return !player.hasSkill("jsrgguanhuo", null, false, false);
			else if (player.hasSkill("twjuxia_used")) return false;
			return event.player !== player && lib.skill.jsrgjuxia.countSkill(event.player) > lib.skill.jsrgjuxia.countSkill(player);
		},
		logTarget: "player",
		derivation: "jsrgguanhuo",
		prompt2(event, player) {
			if (event.name !== "phaseZhunbei") return `令${get.translation(event.card)}对你无效，然后你摸两张牌`;
			return `获得技能〖观火〗`;
		},
		frequent(event, player) {
			return event.name === "phaseZhunbei";
		},
		check(event, player) {
			return event.name === "phaseZhunbei" || get.effect(player, { name: "draw" }, player, player) * 2 - get.effect(player, event.card, event.player, player) > 0;
		},
		async content(event, trigger, player) {
			if (trigger.name === "phaseZhunbei") await player.addSkills("jsrgguanhuo");
			else {
				player.addTempSkill("twjuxia_used");
				trigger.excluded.add(player);
				game.log(trigger.card, "对", player, "无效");
				await player.draw(2);
			}
		},
		ai: { effect: { target_use(card, player, target) {
			if (lib.skill.jsrgjuxia.countSkill(target) >= lib.skill.jsrgjuxia.countSkill(player)) return;
			if (card && (card.cards || card.isCard) && !target.hasSkill("twjuxia_used")) return [
				0,
				.5,
				0,
				.5
			];
		} } },
		subSkill: { used: { charlotte: true } }
	},
	twbojian: {
		audio: "mbbojian",
		init(player, skill) {
			player.addSkill(skill + "_record");
		},
		onremove(player, skill) {
			player.removeTip(skill + "_record");
		},
		trigger: { player: "phaseUseEnd" },
		getPhaseData(event, player) {
			const history = player.getHistory("useCard", (evt) => evt.getParent("phaseUse") === event);
			const count = history.length;
			const suitCount = history.map((evt) => get.suit(evt.card)).toUniqued().length;
			const [lastCount, lastSuitCount] = _status.twbojian?.[player.playerid] ?? [0, 0];
			return {
				count,
				suitCount,
				draw: count !== lastCount && suitCount !== lastSuitCount,
				cards: history.reduce((list, evt) => list.addArray(evt.cards.filterInD("d")), [])
			};
		},
		filter(event, player) {
			const { draw, cards } = get.info("twbojian").getPhaseData(event, player);
			return draw || cards.length > 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const { draw, cards } = get.info("twbojian").getPhaseData(trigger, player);
			if (draw) {
				await player.draw();
				return;
			}
			if (!cards.length) return;
			const result = await player.chooseButtonTarget({
				createDialog: ["博鉴：请将其中一张牌交给一名角色", cards],
				forced: true,
				filterTarget: true,
				ai1(button) {
					return get.value(button.link);
				},
				canHidden: true,
				ai2(target) {
					const card = ui.selected.buttons[0].link;
					return card ? get.value(card, target) * get.attitude(get.player(), target) : 1;
				}
			}).forResult();
			if (result.bool) await result.targets[0].gain({
				cards: result.links,
				animate: "gain2"
			});
		},
		subSkill: { record: {
			init(player, skill) {
				_status.twbojian ??= {};
				_status.twbojian[player.playerid] ??= [0, 0];
				player.addTip(skill, `${get.translation(skill)} 上次 ${_status.twbojian[player.playerid].join("/")}`);
				player.markSkill(skill);
			},
			onremove(player, skill) {
				player.removeTip(skill);
			},
			trigger: { player: "phaseUseAfter" },
			firstDo: true,
			charlotte: true,
			forced: true,
			popup: false,
			async content(event, trigger, player) {
				const { count, suitCount } = get.info("twbojian").getPhaseData(trigger, player);
				_status.twbojian[player.playerid] = [count, suitCount];
				player.addTip(event.name, `${get.translation(event.name)} 上次 ${count}/${suitCount}`);
				player.markSkill(event.name);
			},
			intro: {
				markcount: () => 0,
				content(storage, player) {
					const [count, suitCount] = _status.twbojian?.[player.playerid] ?? [0, 0];
					return `上个出牌阶段使用牌情况：①牌数：${count}；②花色数：${suitCount}`;
				}
			}
		} }
	},
	twjiwei: {
		audio: "mbjiwei",
		trigger: {
			player: "phaseZhunbeiBegin",
			global: "phaseEnd"
		},
		getNum(event, player) {
			let num = 0;
			if (game.countPlayer2((current) => current.hasHistory("lose")) >= 1) num++;
			if (game.countPlayer2((current) => current.hasHistory("damage")) >= 1) num++;
			if (event.name == "phase") return num * 2;
			if (game.hasPlayer2((current) => !current.isAlive())) return 114514;
			return 5;
		},
		filter(event, player) {
			const num = get.info("twjiwei").getNum(event, player);
			if (event.name == "phaseZhunbei") return player.countCards("h") >= num && game.hasPlayer((current) => current != player);
			return event.player != player && num > 0;
		},
		logAudio(event, player) {
			if (event.name === "phaseZhunbei") return ["mbjiwei3.mp3", "mbjiwei4.mp3"];
			return ["mbjiwei1.mp3", "mbjiwei2.mp3"];
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name === "phase") {
				await player.draw(get.info("twjiwei").getNum(trigger, player));
				return;
			}
			const handcards = player.getCards("h");
			const groups = [
				"red",
				"black",
				"none"
			].map((color) => ({
				control: `${color}2`,
				cards: handcards.filter((card) => get.color(card) === color)
			}));
			const max = Math.max(...groups.map((group) => group.cards.length));
			const controls = groups.filter((group) => group.cards.length === max).map((group) => group.control);
			let control = controls[0];
			if (controls.length > 1) control = (await player.chooseControl({
				controls,
				prompt: "济危：请选择一个颜色"
			}).forResult()).control;
			const togive = groups.find((group) => group.control === control).cards;
			if (_status.connectMode) game.broadcastAll(() => {
				_status.noclearcountdown = true;
			});
			const given = /* @__PURE__ */ new Map();
			while (togive.length && game.hasPlayer((current) => current !== player)) {
				const result = await player.chooseCardTarget({
					forced: true,
					togive,
					filterCard(card) {
						return get.event().togive.includes(card);
					},
					selectCard: [1, 1e400],
					position: "h",
					filterTarget: lib.filter.notMe,
					prompt: "济危：请选择要分配的卡牌和目标",
					ai1(card) {
						return !ui.selected.cards.length && card.name === "du" ? 1 : 0;
					},
					ai2(target) {
						const card = ui.selected.cards[0];
						return card ? get.value(card, target) * get.attitude(get.event().player, target) : 0;
					},
					allowChooseAll: true
				}).forResult();
				if (!result.bool) break;
				const { cards, targets } = result;
				const target = targets[0];
				togive.removeArray(cards);
				if (!given.has(target)) given.set(target, []);
				given.get(target).push(...cards);
				player.addGaintag(cards, "twjiwei_given");
			}
			if (_status.connectMode) game.broadcastAll(() => {
				delete _status.noclearcountdown;
				game.stopCountChoose();
			});
			if (given.size) {
				player.removeGaintag("twjiwei_given");
				await game.loseAsync({
					gain_list: Array.from(given),
					player,
					cards: Array.from(given.values()).flat(),
					giver: player,
					animate: "giveAuto"
				}).setContent("gaincardMultiple");
			}
		}
	},
	twanguo: {
		audio: "sbanguo",
		trigger: {
			global: "phaseBefore",
			player: "enterGame"
		},
		group: [
			"twanguo_move",
			"twanguo_draw",
			"twanguo_dying"
		],
		logAudio: () => 2,
		filter(event, player) {
			return game.hasPlayer((current) => current != player) && (event.name != "phase" || game.phaseNumber == 0);
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget("安国：令一名其他角色获得“安国”标记", lib.filter.notMe, true).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.markAuto(event.name + "_effect", [
				"draw",
				"handcard",
				"dying"
			]);
			target.addMark(event.name + "_mark", 1);
			target.addAdditionalSkill(event.name + "_" + player.playerid, event.name + "_mark");
		},
		subSkill: {
			mark: {
				onremove: ["twanguo_mark", "twanguo_effect"],
				marktext: "安",
				charlotte: true,
				intro: {
					name: "安国",
					name2: "安国",
					content(storage, player, skill) {
						let str = "目前拥有的效果：";
						const effect = player.getStorage("twanguo_effect");
						if (!effect?.length) str += "<br>无";
						else effect.forEach((name) => {
							switch (name) {
								case "draw":
									str += "<br><li>摸牌阶段额外摸一张牌";
									break;
								case "handcard":
									str += "<br><li>手牌上限等于其体力上限";
									break;
								case "dying": str += "<br><li>脱离濒死状态后，摸一张牌";
							}
						});
						return str;
					}
				},
				forced: true,
				trigger: { player: ["phaseDrawBegin1", "dyingAfter"] },
				filter(event, player) {
					const storage = player.getStorage("twanguo_effect");
					if (event.name == "phaseDraw") return !event.numFixed && storage.includes("draw");
					return storage.includes("dying");
				},
				async content(event, trigger, player) {
					if (trigger.name == "phaseDraw") trigger.num++;
					else await player.draw();
				},
				mod: { maxHandcardBase(player, num) {
					if (player.getStorage("twanguo_effect").includes("handcard")) return player.maxHp;
					return num;
				} }
			},
			move: {
				audio: ["sbanguo1.mp3", "sbanguo2.mp3"],
				trigger: { player: "phaseUseBegin" },
				filter(event, player) {
					return game.hasPlayer((current) => current.hasSkill("twanguo_mark")) && game.hasPlayer((current) => !current.hasMark("twanguo_mark") && current != player);
				},
				async cost(event, trigger, player) {
					const targets = game.filterPlayer((current) => current.hasSkill("twanguo_mark"));
					const prompt2 = targets.length == 1 ? "将" + get.translation(targets[0]) + "的“安国”交给一名其他角色" : "选择一名有“安国”的角色，将该标记交给一名未拥有“安国”的其他角色";
					const result = await player.chooseTarget(get.prompt("twanguo"), prompt2, targets.length == 1 ? 1 : 2, (card, player, target) => {
						if (ui.selected.targets.length == 0 && _status.event.targets.length > 1) return target.hasSkill("twanguo_mark");
						return !target.hasMark("twanguo_mark") && target != player;
					}).set("ai", (target) => {
						var player = _status.event.player;
						if (ui.selected.targets.length == 0 && _status.event.targets.length > 1) return -get.attitude(player, target);
						return get.attitude(player, _status.event.targets[0]) < get.attitude(player, target);
					}).set("targets", targets).set("animate", false).forResult();
					event.result = {
						bool: result?.bool,
						cost_data: result?.targets
					};
				},
				async content(event, trigger, player) {
					const targets = event.cost_data;
					let target1, target2;
					if (targets.length == 1) {
						target1 = game.filterPlayer((current) => current.hasSkill("twanguo_mark"))[0];
						target2 = targets[0];
					} else {
						target1 = targets[0];
						target2 = targets[1];
					}
					player.line2([target1, target2], "green");
					const map = target1.additionalSkills;
					for (const key in map) {
						if (key.indexOf("twanguo_") != 0) continue;
						const id = parseInt(key.slice(8));
						target2.markAuto("twanguo_effect", target1.getStorage("twanguo_effect"));
						target1.removeAdditionalSkill("twanguo_" + id);
						target2.addMark("twanguo_mark", 1);
						target2.addAdditionalSkill("twanguo_" + id, "twanguo_mark");
					}
				}
			},
			draw: {
				audio: ["sbanguo1.mp3", "sbanguo2.mp3"],
				enable: "phaseUse",
				usable: 1,
				prompt: "摸等同于一名拥有“安国”标记的角色已损失体力值张牌，并交给其等量的牌",
				filter(event, player) {
					return game.hasPlayer((target) => target.hasMark("twanguo_mark") && target.isDamaged());
				},
				filterTarget(card, player, target) {
					return target.hasMark("twanguo_mark") && target.isDamaged();
				},
				async content(event, trigger, player) {
					const { target } = event, num = target.getDamagedHp();
					await player.draw(num);
					await player.chooseToGive(target, num, "he", true);
				},
				ai: {
					order: 7,
					result: { target: 1 }
				}
			},
			dying: {
				audio: "sbanguo3.mp3",
				trigger: { global: "dying" },
				filter(event, player) {
					const skill = "twanguo_effect";
					if (event.player == player) return game.hasPlayer((target) => target.getStorage(skill).length > 0);
					if (event.player.hasMark("twanguo_mark")) return event.player.getStorage(skill).length > 0;
					return false;
				},
				logTarget: "player",
				async cost(event, trigger, player) {
					const createDialog = [`###${get.prompt(event.skill, trigger.player)}###移去一个效果令其将体力回复至1点`, [[
						["draw", "摸牌阶段额外摸一张牌"],
						["handcard", "手牌上限等于其体力上限"],
						["dying", "脱离濒死状态后，摸一张牌"]
					], "textbutton"]], target = trigger.player;
					if (trigger.player == player) {
						const result = await player.chooseButtonTarget({
							createDialog,
							filterButton(button) {
								return game.hasPlayer((target) => target.getStorage("twanguo_effect").includes(button.link));
							},
							complexTarget: true,
							filterTarget(card, player, target) {
								const link = ui.selected.buttons?.[0]?.link;
								if (link) return target.getStorage("twanguo_effect").includes(link);
								return false;
							},
							ai1(button) {
								switch (button.link) {
									case "draw": return 4;
									case "handcard": return 3;
									case "dying": return 5;
								}
							},
							ai2(target) {
								const player = get.player(), att = get.attitude(player, target);
								if (!ui.selected.buttons?.[0]?.link) return 0;
								if (att < 0) return -att + 2;
								if (player.countCards("h", function(card) {
									const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
									if (mod2 != "unchanged") return mod2;
									const mod = game.checkMod(card, player, player, "unchanged", "cardSavable", player);
									if (mod != "unchanged") return mod;
									let savable = get.info(card).savable;
									if (typeof savable == "function") savable = savable(card, player, player);
									return savable;
								}) >= 1 - player.hp) return 0;
								return 1;
							}
						}).forResult();
						event.result = {
							bool: result?.bool,
							cost_data: {
								link: result?.links?.[0],
								remover: result?.targets?.[0]
							}
						};
					} else {
						const result = await player.chooseButton(createDialog).set("filterButton", (button) => {
							return get.event().targetx.getStorage("twanguo_effect").includes(button.link);
						}).set("targetx", target).set("ai", (button) => {
							const player = get.player(), target = get.event().targetx;
							if (get.attitude(player, target) <= 0 || player.countCards("h", function(card) {
								const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
								if (mod2 != "unchanged") return mod2;
								const mod = game.checkMod(card, player, target, "unchanged", "cardSavable", player);
								if (mod != "unchanged") return mod;
								let savable = get.info(card).savable;
								if (typeof savable == "function") savable = savable(card, player, target);
								return savable;
							}) >= 1 - target.hp) return 0;
							switch (button.link) {
								case "draw": return 4;
								case "handcard": return 3;
								case "dying": return 5;
							}
						}).forResult();
						event.result = {
							bool: result?.bool,
							cost_data: { link: result?.links?.[0] }
						};
					}
				},
				async content(event, trigger, player) {
					const link = event.cost_data.link;
					let remover;
					if (event.cost_data.remover) remover = event.cost_data.remover;
					else remover = trigger.player;
					player.line(remover);
					remover.unmarkAuto("twanguo_effect", link);
					await trigger.player.recoverTo(1);
				}
			}
		}
	},
	twhuantu: {
		audio: "huantu",
		trigger: { global: "phaseDrawBefore" },
		round: 1,
		filter(event, player) {
			return player.countCards("he") > 0 && event.player != player;
		},
		checkx(event, player) {
			const target = event.player;
			return get.attitude(player, target) > 0 && (target.hasSkill("pingkou") || target.skipList.includes("phaseUse") || target.isDamaged() && target.hp <= 2 || target.needsToDiscard());
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseCard(get.prompt(event.skill, trigger.player), "交给其一张牌并令其暂时跳过摸牌阶段", "he").set("ai", function(card) {
				if (!_status.event.checkx) return 0;
				return 1 + Math.random();
			}).set("checkx", lib.skill.huantu.checkx(trigger, player)).forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = event.targets[0], { cards } = event;
			await player.give(cards, target);
			trigger.cancel();
			player.addTempSkill(event.name + "_effect");
		},
		subSkill: { effect: {
			audio: "huantu",
			trigger: { global: "phaseJieshuBegin" },
			forced: true,
			charlotte: true,
			logTarget: "player",
			filter(event, player) {
				return event.player.isIn();
			},
			async content(event, trigger, player) {
				const target = trigger.player, str = get.translation(target), list = ["令" + str + "回复1点体力并摸两张牌", "摸三张牌，然后交给" + str + "两张手牌"];
				const result = await player.chooseControl().set("choiceList", list).set("choice", target.isDamaged() ? 0 : 1).forResult();
				const funcs = [async function() {
					await target.recover();
					await target.draw(2);
				}, async function() {
					await player.draw(3);
					if (player.countCards("h") && target.isIn()) await player.chooseToGive(target, "h", 2, true);
				}];
				await funcs[result?.index]?.();
				if (!target.hasHistory("sourceDamage", (evt) => evt.num) && player.inRange(target)) {
					const index = 1 - result.index;
					if (!(await player.chooseBool("缓图：是否执行另一项？", list[index]).set("choice", get.attitude(player, target) > 0).forResult()).bool) return;
					await funcs[index]?.();
				}
			}
		} }
	},
	twbihuo: {
		audio: "bihuo",
		trigger: { global: "dyingAfter" },
		logTarget: "player",
		limited: true,
		skillAnimation: true,
		animationColor: "gray",
		filter(event, player) {
			return event.player.isIn();
		},
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		async content(event, trigger, player) {
			const target = trigger.player, skill = event.name + "_effect", num = Math.max(3, game.countPlayer());
			player.awakenSkill(event.name);
			await target.draw(num);
			target.addTempSkill(skill, "roundStart");
			target.addMark(skill, num, false);
		},
		subSkill: { effect: {
			onremove: true,
			charlotte: true,
			mod: { globalTo(from, to, distance) {
				return distance + to.countMark("twbihuo_effect");
			} },
			intro: { content: "其他角色至你的距离+#" }
		} }
	},
	twmingce: {
		audio: "sbmingce",
		enable: "phaseUse",
		position: "he",
		filter(event, player) {
			return player.countCards("he") > 0 && player.getStorage("twmingce_used").length < 2;
		},
		filterCard: true,
		check(card) {
			if (get.player().getStorage("twmingce_used").includes(1)) return 6 - get.value(card);
			return 8 - get.value(card);
		},
		filterTarget: lib.filter.notMe,
		selectTarget: 1,
		discard: false,
		lose: false,
		delay: false,
		onremove: true,
		group: "twmingce_hit",
		async content(event, trigger, player) {
			const { cards } = event, { target } = event, name = "twmingce_used", storage = player.getStorage(name);
			const extra = storage.length < 1 ? 1 : 0;
			await player.give(cards, target);
			let choices = ["选项一", "选项二"], choiceList = [`失去1点体力，令${get.translation(player)}摸${get.cnNumber(2 + extra)}张牌并获得1枚“策”`, `摸${get.cnNumber(1 + extra)}张牌`];
			storage.forEach((num) => {
				choices.remove(`选项${get.cnNumber(num + 1, true)}`);
				choiceList[num] = "<span style=\"opacity:0.5\">" + choiceList[num] + "</span>";
			});
			let result;
			if (choices.length == 1) result = { index: storage[0] == 0 ? 1 : 0 };
			else result = await target.chooseControl({
				controls: choices,
				choiceList,
				prompt: get.translation(player) + "对你发动了【明策】，请选择一项",
				choice: 1
			}).forResult();
			if (typeof result?.index !== "number") return;
			player.addTempSkill(name, ["phaseChange", "phaseUseAfter"]);
			player.markAuto(name, result.index);
			if (result.index == 0) {
				await target.loseHp();
				await player.draw({ num: 2 + extra });
				player.addMark(event.name, 1);
			} else await target.draw({ num: 1 + extra });
		},
		marktext: "策",
		intro: {
			name: "策(明策)",
			name2: "策",
			content: "mark"
		},
		ai: {
			result: { target(player, target) {
				if (!player.getStorage("twmingce_used").includes(1)) return 1;
				return -1;
			} },
			order: 8.5,
			expose: .2
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true
			},
			hit: {
				audio: "sbmingce",
				trigger: { player: "phaseUseBegin" },
				filter(event, player) {
					return player.hasMark("twmingce");
				},
				async cost(event, trigger, player) {
					const num = player.countMark("twmingce");
					event.result = await player.chooseTarget({
						prompt: get.prompt(event.skill),
						prompt2: "移去所有“策”，对一名其他角色造成" + num + "点伤害",
						filterTarget: lib.filter.notMe,
						ai(target) {
							const player = _status.event.player;
							const eff = get.damageEffect(target, player, player);
							let num = player.countMark("twmingce");
							if (target.hasSkillTag("filterDamage", null, { player })) num = 1;
							return eff * num;
						}
					}).forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0], num = player.countMark("twmingce");
					player.removeMark("twmingce", num);
					await target.damage({ num });
				}
			}
		}
	},
	twfushu: {
		audio: 2,
		enable: "chooseToUse",
		hiddenCard(player, name) {
			return name === "tao" && player.countCards("h") > 0 && !player.hasSkillTag("noCompareSource");
		},
		filter(event, player) {
			if (event.twfushu) return false;
			return event.filterCard({
				name: "tao",
				isCard: true
			}, player, event) && player.countCards("h") && !player.hasSkillTag("noCompareSource");
		},
		filterCard: () => true,
		selectCard: 1,
		lose: false,
		discard: false,
		delay: false,
		log: false,
		check(card) {
			if (typeof card == "string" && lib.skill[card]) return (lib.skill[card].check || function() {
				return 0;
			})();
			get.owner(card);
			var getn = function(card) {
				return get.number(card);
			};
			_status.event.getParent();
			var addi = get.value(card) >= 8 && get.type(card) != "equip" ? -6 : 0;
			if (card.name == "du") addi -= 5;
			return getn(card) - get.value(card) / 5 + addi;
		},
		prompt: "选择一张手牌与牌堆顶的一张牌拼点：若你赢，你视为使用一张【桃】；若你没赢，你下次受到的伤害值+1",
		async precontent(event, trigger, player) {
			player.logSkill("twfushu");
			player.tempBanSkill("twfushu", null, false);
			const next = player.chooseToCompare().set("target", "cardPile");
			next.fixedResult ??= {};
			next.fixedResult[player.playerid] = event.result.cards[0];
			event.result.card = {
				name: "tao",
				isCard: true
			};
			delete event.result.cards;
			if (!(await next.forResult()).bool) {
				player.addSkill("twfushu_damage");
				player.addMark("twfushu_damage", 1, false);
				const evt = event.getParent();
				evt.set("twfushu", true);
				evt.goto(0);
				delete evt.openskilldialog;
				return;
			}
		},
		viewAs: {
			name: "tao",
			isCard: true
		},
		ai: {
			save: true,
			skillTagFilter(player, tag, arg) {
				return player.countCards("h") > 0 && !player.hasSkillTag("noCompareSource");
			},
			order: 7,
			result: { player(player) {
				if (_status.event.dying) return get.attitude(player, _status.event.dying);
				return 1;
			} }
		},
		subSkill: { damage: {
			onremove: true,
			intro: { content: "下次受到的伤害+#" },
			charlotte: true,
			forced: true,
			trigger: { player: "damageBegin3" },
			filter(event, player) {
				return player.hasMark("twfushu_damage");
			},
			async content(event, trigger, player) {
				trigger.num += player.countMark(event.name);
				player.removeSkill(event.name);
			}
		} }
	},
	twxiumu: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return game.hasPlayer((current) => current.countCards("h") && current != player);
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
				return target.hasCards("h") && target != player;
			}).set("ai", (target) => {
				const player = get.player();
				const num = player.countCards("h") - target.countCards("h");
				return get.attitude(player, target) * (num / 2);
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			let cards = [];
			if (target.getCards("h").reduce((num, card) => {
				return num + get.number(card, target);
			}, 0) < 13) cards = target.getCards("h");
			else cards = (await target.chooseCard(`修睦：请选择点数之和大于等于13的手牌与${get.translation(player)}的手牌交换`, [1, 1e400], true, "h").set("filterOk", () => {
				const player = get.player();
				const selected = ui.selected.cards;
				if (!selected?.length) return false;
				return selected.reduce((num, card) => {
					return num + get.number(card, player);
				}, 0) >= 13;
			}).set("ai", (card) => {
				const player = get.player();
				const att = get.attitude(player, get.event().sourcex);
				if (ui.selected.cards.reduce((num, cardx) => {
					return num + get.number(cardx, player);
				}, 0) < 13) {
					if (att > 0) return 8 - get.value(card);
					return Math.ceil(get.number(card, player) / 4) * Math.max(1, 6 - get.value(card));
				}
				return 0;
			}).set("sourcex", player).forResult())?.cards;
			if (get.itemtype(cards) == "cards") await target.swapHandcards(player, cards, player.getCards("h"));
		},
		ai: {
			maixie_defend: true,
			effect: { target(card, player, target) {
				if (player.hasSkillTag("jueqing", false, target)) return [1, -1.5];
				if (!target.hasFriend()) return;
				if (get.tag(card, "damage")) return [
					1,
					0,
					0,
					-.7
				];
			} }
		}
	},
	twhuiyu: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return true;
		},
		async cost(event, trigger, player) {
			const targetprompt = Math.random() > .25 ? ["代替", "被代替"] : ["替罪羊", "躺赢狗"];
			if (targetprompt[1] == "躺赢狗") trigger.set("twhuiyu_tyg", true);
			event.result = await player.chooseTarget(get.prompt2(event.skill), 2).set("ai", (target) => {
				if (!ui.selected.targets.length) return -get.attitude(get.player(), target);
				return get.attitude(get.player(), target);
			}).set("targetprompt", targetprompt).set("multitarget", true).set("multiline", true).set("complexTarget", true).set("complexSelect", true).forResult();
		},
		async content(event, trigger, player) {
			const source = event.targets[0], target = event.targets[1], skill = event.name + "_effect";
			target.addTempSkill(skill, { player: "phaseUseAfter" });
			if (target.storage[skill]) delete target.storage[skill];
			target.markAuto(skill, [source]);
			target.addTip(skill, get.translation(skill) + " " + get.translation(source));
			if (trigger.twhuiyu_tyg) player.chat(`${get.translation(target)}的评分是3.0，躺赢狗！`);
		},
		subSkill: { effect: {
			charlotte: true,
			onremove(player, skill) {
				delete player.storage[skill];
				player.removeTip(skill);
			},
			intro: {
				markcount: () => 0,
				content: "你出牌阶段的替罪羊为：$"
			},
			trigger: { source: "damageBefore" },
			logTarget(event, player) {
				return game.findPlayer((target) => player.getStorage("twhuiyu_effect").includes(target));
			},
			forced: true,
			filter(event, player) {
				return lib.skill.twhuiyu_effect.logTarget(event, player)?.isIn() && player.isPhaseUsing();
			},
			async content(event, trigger, player) {
				const source = event.targets[0];
				if (source.isIn()) {
					trigger.source = source;
					game.log(source, "代替", player, "成为伤害来源");
					source.line(trigger.player);
				}
			}
		} }
	},
	twbeixing: {
		audio: 2,
		round: 1,
		trigger: { global: "phaseUseEnd" },
		filter(event, player) {
			return player != event.player && event.player.countCards("h") && !event.player.hasHistory("sourceDamage");
		},
		check(event, player) {
			return get.attitude(player, event.player) < 0 && event.player.countDiscardableCards(player, "h");
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			await player.showCards(target.getCards("h"), `${get.translation(player)}发动了〖${get.translation(event.name)}〗`);
			if (target.countDiscardableCards(player, "h") > 0) await player.discardPlayerCard(target, "h", true, "visible");
			const targets = player.getAllHistory("useSkill", (evt) => evt.skill == "twhuiyu").reduce((list, evt) => {
				return list.add(evt.targets[0]);
			}, []).filter((targetx) => {
				return targetx.isIn() && target.countGainableCards(targetx, "h") > 0;
			});
			if (targets.length && player.hp > target.hp) {
				const result = await player.chooseTarget(`狈行：你可令一名角色获得${get.translation(target)}的一张手牌`, (card, player, target) => {
					return get.event().targets.includes(target) && target != get.event().sourcex;
				}).set("ai", (target) => {
					return get.effect(get.event().sourcex, { name: "shunshou_copy2" }, target, player);
				}).set("targets", targets).set("sourcex", target).forResult();
				if (!result?.bool) return;
				const gainer = result.targets[0];
				player.line(gainer);
				await gainer.gainPlayerCard(target, "h", true, "visible");
			}
		}
	},
	twhanhong: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (player.getStorage("twhanhong_used").length >= 4) return false;
			return player.countDiscardableCards(player, "h") > 0;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog(get.prompt2("twhanhong"));
			},
			chooseControl(event, player) {
				const choices = lib.suit.filter((s) => !player.getStorage("twhanhong_used").includes(s));
				choices.push("cancel2");
				return choices;
			},
			check(event, player) {
				return lib.suit.filter((s) => !player.getStorage("twhanhong_used").includes(s)).randomGet();
			},
			backup(result, player) {
				return {
					audio: "twhanhong",
					suit: result.control,
					filterCard: true,
					position: "he",
					selectCard() {
						const player = get.player();
						return lib.suit.map((s) => {
							return player.countCards("h", { suit: s });
						}).sort((a, b) => b - a)[0];
					},
					async content(event, trigger, player) {
						const suit = lib.skill.twhanhong_backup.suit;
						const cards = event.cards;
						player.popup(suit);
						player.addTempSkill("twhanhong_used", "phaseUseAfter");
						player.markAuto("twhanhong_used", [suit]);
						let view = [];
						for (let i = 0; i < cards.length; i++) {
							let card = get.cardPile((card) => {
								return get.suit(card) == suit && !view.includes(card);
							});
							if (!card) break;
							view.add(card);
						}
						if (!view.length) {
							player.chat(`bro牌堆没有${suit}牌了`);
							return;
						}
						const card = (await player.chooseCardButton("翰鸿：请选择要获得的牌", view, true).set("ai", (button) => get.buttonValue(button)).forResult()).links[0];
						game.log(player, "从牌堆获得一张牌");
						await player.gain(card, "draw");
						if (cards.some((cardx) => get.suit(cardx) == "club")) await player.draw();
					}
				};
			},
			prompt(result, player) {
				const nums = lib.suit.map((s) => {
					return player.countCards("h", { suit: s });
				}).sort((a, b) => b - a);
				return `请弃置${nums[0]}张牌，然后观看牌堆顶前${nums[0]}张${get.translation(result.contrl)}牌并获得其中一张`;
			}
		},
		ai: {
			order: 7,
			result: { player: 1 }
		},
		subSkill: { used: {
			onremove: true,
			charlotte: true,
			intro: { content: "已发动过的花色：$" }
		} }
	},
	twhuazhang: {
		audio: 3,
		logAudio: (index) => typeof index === "number" ? "twhuazhang" + index + ".mp3" : 2,
		trigger: { player: "phaseUseEnd" },
		filter(event, player) {
			return player.countCards("h") >= 2 && player.hasCard((card) => player.canRecast(card), "h");
		},
		check: () => true,
		async content(event, trigger, player) {
			const cards = player.getCards("h", (card) => player.canRecast(card)), num = cards.length;
			await player.recast(cards);
			let count = 0;
			if (cards.map((card) => get.suit(card)).unique().length == 1) count++;
			const nums = cards.map((card) => get.number(card)).unique().sort((a, b) => a - b);
			if (nums.length == cards.length && nums.length > 1) {
				if (nums[nums.length - 1] - nums[0] == nums.length - 1) count++;
			}
			if (cards.map((card) => get.name(card, player)).unique().length == 1) count++;
			if (count > 0) {
				player.logSkill("twhuazhang", null, null, null, [3]);
				await player.draw(num);
			}
			if (count > 1) {
				player.addTempSkill("twhuazhang_hs");
				player.addMark("twhuazhang_hs", num, false);
			}
			if (count > 2) {
				await player.draw(num);
				player.addMark("twhuazhang_hs", num, false);
			}
		},
		subSkill: { hs: {
			onremove: true,
			charlotte: true,
			markimage: "image/card/handcard.png",
			mod: { maxHandcard(player, num) {
				return num + player.countMark("twhuazhang_hs");
			} },
			intro: { content: "本回合手牌上限+#" }
		} }
	},
	twqianxiong: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		manualConfirm: true,
		async content(event, trigger, player) {
			const cards = get.cards(5, true);
			const result = await player.chooseButton(["潜凶：选择一张要扣置的牌", cards], true).set("ai", (button) => {
				return get.player().getUseValue(button.link);
			}).forResult();
			if (!result?.bool || !result.links?.length) return;
			const card = result.links[0];
			const result2 = await player.chooseTarget(`潜凶：将${get.translation(card)}正面向下置于一名角色的武将牌上`, true).set("ai", (target) => -get.attitude(get.player(), target)).forResult();
			if (!result2?.bool || !result2.targets?.length) return;
			const target = result2.targets[0];
			player.line(target);
			game.log(player, "将一张牌正面向下置于", target, "的武将牌上");
			await target.addToExpansion(card, player, "give").set("gaintag", ["twqianxiong"]);
		},
		intro: {
			markcount: "expansion",
			content(storage, player, skill) {
				return `共扣置${player.getExpansions("twqianxiong").length}张牌`;
			}
		},
		ai: {
			order: 5,
			result: { player: 1 }
		},
		group: ["twqianxiong_effect"],
		subSkill: {
			damage: {
				audio: "twqianxiong",
				onremove: true,
				forced: true,
				charlotte: true,
				trigger: { global: ["useCard", "respond"] },
				filter(event, player) {
					const target = event.player;
					if (!player.getStorage("twqianxiong_damage").includes(target)) return false;
					return target.getExpansions("twqianxiong").some((card) => card.name == event.card.name);
				},
				logTarget: "player",
				async content(event, trigger, player) {
					trigger.player.damage();
				}
			},
			effect: {
				audio: "twqianxiong",
				trigger: { global: "phaseUseBegin" },
				filter(event, player) {
					return event.player.getExpansions("twqianxiong").length;
				},
				async cost(event, trigger, player) {
					const list = [`本回合每当其使用或打出与其「潜凶」牌相同牌名的牌时，你对其造成1点伤害，本回合结束你移除与其使用或打出过的相同名牌的「潜凶」牌`, `你依次使用其所有「潜凶」牌`], target = trigger.player;
					const result = await player.chooseControl().set("choiceList", list).set("prompt", `潜凶：为${get.translation(target)}选择一项`).set("ai", () => {
						if (get.attitude(get.player(), get.event().target) > 0) return "cancel2";
						return ["选项一", "选项二"].randomGet();
					}).set("target", target).forResult();
					if (result.control != "cancel2") event.result = {
						bool: true,
						cost_data: result.control
					};
				},
				async content(event, trigger, player) {
					const control = event.cost_data, target = trigger.player;
					if (control == "选项一") {
						player.addTempSkill("twqianxiong_damage");
						player.markAuto("twqianxiong_damage", [target]);
						target.when("phaseEnd").step(async (event, trigger, player) => {
							const cards = player.getExpansions("twqianxiong").filter((card) => {
								return player.hasHistory("useCard", (evt) => evt.card.name == card.name) || player.hasHistory("respond", (evt) => evt.card.name == card.name);
							});
							if (!cards.length) return;
							await player.loseToDiscardpile(cards);
						});
					} else if (control == "选项二") {
						const cards = target.getExpansions("twqianxiong").slice(0);
						if (!cards.length) return;
						while (target.isAlive() && cards.some((card) => player.hasUseTarget(card))) {
							const card = (await player.chooseButton(true, ["潜凶：请使用其中一张牌", cards]).set("filterButton", (button) => {
								return get.player().hasUseTarget(button.link);
							}).set("ai", (button) => {
								return get.order(button.link);
							}).forResult()).links[0];
							cards.remove(card);
							player.$gain2(card, false);
							game.delayx();
							await player.chooseUseTarget(card, true);
						}
					}
				}
			}
		}
	},
	twzhengshi: {
		audio: 3,
		logAudio: (index) => typeof index === "number" ? "twzhengshi" + index + ".mp3" : 1,
		derivation: ["twjunsi"],
		forced: true,
		locked: false,
		trigger: {
			global: "phaseBefore",
			player: "enterGame"
		},
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			let targets;
			if (game.countPlayer() <= 3) targets = game.filterPlayer();
			else targets = (await player.chooseTarget(`争適：请选择两名其他角色，然后你和这些角色获得〖隽嗣〗`, 2, lib.filter.notMe, true).set("ai", (target) => -get.attitude(get.player(), target)).forResult()).targets.concat([player]).sortBySeat();
			player.line(targets, "thunder");
			for (const target of targets) await target.addSkills(["twjunsi"]);
		},
		group: ["twzhengshi_change"],
		subSkill: { change: {
			popup: false,
			trigger: { global: ["roundStart", "dieAfter"] },
			filter(event, player) {
				if (!player.hasSkill("twjunsi")) return false;
				return event.name == "die" ? event.player.hasSkill("twjunsi") : game.roundNumber == 1;
			},
			async cost(event, trigger, player) {
				event.result = await player.chooseTarget(`争適：令一名角色〖隽嗣〗的摸牌数或弃牌数+1或-1`, (card, player, target) => {
					return target.hasSkill("twjunsi");
				}).set("ai", (target) => {
					return Math.random();
				}).forResult();
			},
			async content(event, trigger, player) {
				const target = event.targets[0];
				const list = [
					"摸牌数+1",
					"摸牌数-1",
					"弃牌数+1",
					"弃牌数-1"
				];
				const num = (await player.chooseButton([
					`争適：令${get.translation(target)}〖隽嗣〗的摸牌数或弃牌数+1或-1`,
					[list.slice(0, 2).map((item, index) => [index, item]), "tdnodes"],
					[list.slice(2, 4).map((item, index) => [index + 2, item]), "tdnodes"]
				], true, 1).set("filterButton", function(button) {
					const num = button.link + 1;
					if (num % 2 == 0) return get.event().target.getStorage("twjunsi")[num / 2 - 1] > 0;
					return true;
				}).set("target", target).set("ai", (button) => {
					const att = get.attitude(get.player(), get.event().target);
					switch (button.link) {
						case 0: return att * 1;
						case 1: return -att * 1;
						case 2: return -att * 1.5;
						case 3: return att * 1.5;
					}
				}).forResult()).links[0] + 1;
				player.logSkill("twzhengshi", [target], null, null, [get.rand(2, 3)]);
				target.popup(list[num - 1]);
				game.log(target, "〖隽嗣〗的", list[num - 1]);
				target.storage.twjunsi[Math.ceil(num / 2) - 1] += num % 2 == 1 ? 1 : -1;
				target.markAuto("twjunsi");
			}
		} }
	},
	twjunsi: {
		audio: 4,
		init(player, skill) {
			player.storage[skill] = [1, 1];
		},
		onremove: true,
		mark: true,
		intro: {
			markcount(storage, player) {
				return storage[0] + "/" + storage[1];
			},
			content(storage, player) {
				return `<li>摸牌数：${storage[0]}<br><li>弃牌数：${storage[1]}`;
			}
		},
		locked: true,
		group: ["twjunsi_source", "twjunsi_end"],
		subSkill: {
			source: {
				forced: true,
				usable: 2,
				trigger: { source: "damageSource" },
				logAudio(event, player) {
					if (player.name == "huan_caopi") return ["twjunsi1.mp3", "twjunsi2.mp3"];
				},
				filter(event, player) {
					if (!game.hasPlayer((target) => target != player && target.hasSkill("twjunsi")) ? true : event.player.hasSkill("twjunsi")) return player.getStorage("twjunsi")[0] > 0;
					return false;
				},
				async content(event, trigger, player) {
					const num = player.getStorage("twjunsi")[0];
					player.draw(num);
				}
			},
			end: {
				forced: true,
				usable: 2,
				trigger: { player: "damageEnd" },
				logAudio(event, player) {
					if (player.name == "huan_caopi") return ["twjunsi3.mp3", "twjunsi4.mp3"];
				},
				filter(event, player) {
					if (!event.source) return false;
					if (!game.hasPlayer((target) => target != player && target.hasSkill("twjunsi")) ? true : event.source.hasSkill("twjunsi")) return player.getStorage("twjunsi")[1] > 0 && player.countDiscardableCards(player, "he") > 0;
					return false;
				},
				async content(event, trigger, player) {
					const num = player.getStorage("twjunsi")[1];
					player.chooseToDiscard({
						selectCard: num,
						position: "he",
						forced: true
					});
				}
			}
		}
	},
	twmiewei: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		prompt2: (event, player) => `出牌阶段开始时，你可令此阶段使用【杀】的次数等同于你攻击范围内的角色数（当前为${game.countPlayer((current) => player.inRange(current))}）。`,
		check(event, player) {
			return game.countPlayer((current) => player.inRange(current)) > 0;
		},
		async content(event, trigger, player) {
			player.addTempSkill(`${event.name}_effect`, "phaseUseAfter");
			player.markSkill(`${event.name}_effect`);
		},
		group: ["twmiewei_damage"],
		subSkill: {
			damage: {
				audio: "twmiewei",
				forced: true,
				locked: false,
				trigger: { source: "damageBegin1" },
				filter(event, player) {
					return event.notLink() && event?.card?.name == "sha" && event.getParent("useCard").targets?.includes(event.player);
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const num = game.getGlobalHistory("everything", (evt) => {
						return evt.name === "useCard" && evt?.card?.name === "sha" && evt.targets;
					}).reduce((list, evt) => {
						return list.addArray(evt.targets);
					}, []).length;
					trigger.num += Math.min(5, num);
				}
			},
			effect: {
				charlotte: true,
				mod: { cardUsable: function(card, player, num) {
					if (card.name == "sha") return game.countPlayer((current) => player.inRange(current));
				} },
				intro: {
					markcount(storage, player) {
						return player.getCardUsable("sha");
					},
					content(storage, player, skill) {
						return `还可使用${player.getCardUsable("sha")}张【杀】`;
					}
				}
			}
		}
	},
	twmiyong: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCard((card) => get.name(card, player) == "sha", "h");
		},
		filterCard: (card, player) => get.name(card, player) == "sha" && !player.getStorage("twmiyong_effect").includes(card),
		check: (card, player) => player.getUseValue(card),
		position: "h",
		selectCard: [1, 2],
		lose: false,
		discard: false,
		delay: false,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const cards = event.cards;
			const skill = "twmiyong_effect";
			await player.showCards(cards);
			player.addGaintag(cards, skill);
			player.addSkill(skill);
			cards.forEach((card) => {
				card.storage[skill] = true;
			});
		},
		subSkill: { effect: {
			audio: "twmiyong",
			mod: { aiOrder(card, player, num) {} },
			onremove(player, skill) {
				player.removeGaintag(skill);
				delete player.storage[skill];
			},
			charlotte: true,
			forced: true,
			trigger: { global: [
				"loseAfter",
				"loseAsyncAfter",
				"cardsDiscardAfter"
			] },
			getSha(event, player) {
				let gain = [];
				const cards = event.cards.filter((card) => card.storage.twmiyong_effect);
				if (!cards.length) return gain;
				let use = [], respond = [], discard = [];
				game.checkGlobalHistory("cardMove", (evt) => {
					const cardsx = evt.cards;
					if (!cardsx || !cardsx.some((card) => cards.includes(card))) return false;
					if (event.name.indexOf("lose") == 0 && ["lose", "loseAsync"].includes(evt.name)) {
						if (evt.position != ui.discardPile || evt.type != "discard" || evt.getlx === false) return false;
						discard.add(evt);
					} else if (evt.name == "cardsDiscard" && event.name == "cardsDiscard") {
						const evtx = evt.getParent();
						if (evtx.name !== "orderingDiscard") return false;
						const evt2 = evtx.relatedEvent || evtx.getParent();
						if (evt2.name == "useCard") use.add(evt);
						else if (evt2.name == "respond") respond.add(evt);
					}
				});
				gain.addArray(cards.filter((card) => {
					return [
						use,
						respond,
						discard
					].some((list) => list.filter((evt) => evt.cards.includes(card)).indexOf(event) == 0);
				}));
				return gain.filterInD("d");
			},
			filter(event, player) {
				if (event.name.indexOf("lose") == 0) {
					if (event.position != ui.discardPile || event.type != "discard" || event.getlx === false) return false;
				} else {
					const evt = event.getParent();
					if (evt.name !== "orderingDiscard") return false;
					const evt2 = evt.relatedEvent || evt.getParent();
					if (!["useCard", "respond"].includes(evt2.name)) return false;
				}
				const cards = lib.skill.twmiyong_effect.getSha(event, player);
				if (cards.length) {
					event.set("twmiyong_effect", cards);
					return true;
				}
				return false;
			},
			async content(event, trigger, player) {
				const cards = trigger[event.name].filterInD("d");
				if (!cards.length) return;
				await player.showCards(cards);
				await player.gain(cards, "gain2").set("gaintag", [event.name]);
			}
		} }
	},
	twjinglve: {
		audio: "jinglve",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			if (player.hasSkill("twjinglve2")) return false;
			return game.hasPlayer((target) => lib.skill.twjinglve.filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return target.hasCards("h");
		},
		async content(event, trigger, player) {
			const target = event.target;
			player.markAuto("jinglve4", [target]);
			const result = await player.chooseButton(["选择一张牌作为「死士」", target.getCards("h")], true).set("ai", (button) => {
				const card = button.link;
				const val = get.event().getParent().target.getUseValue(card);
				return Math.max(val, get.value(card));
			}).forResult();
			if (result?.bool && result.links?.length) {
				player.storage.twjinglve2 = target;
				player.storage.twjinglve3 = result.links[0];
				player.addSkill("twjinglve2");
			}
		},
		ai: {
			order: 12,
			result: { target: -1 }
		}
	},
	twjinglve2: {
		mark: true,
		intro: {
			name: "死士",
			mark(dialog, content, player) {
				dialog.addText("记录目标");
				dialog.add([content]);
				if (player == game.me || player.isUnderControl()) {
					dialog.addText("死士牌");
					dialog.add([player.storage.twjinglve3]);
				}
			}
		},
		sourceSkill: "twjinglve",
		onremove(player) {
			delete player.storage.twjinglve2;
			delete player.storage.twjinglve3;
		},
		charlotte: true,
		trigger: { global: "dieEnd" },
		filter(event, player) {
			return event.player === player.storage.twjinglve2;
		},
		silent: true,
		lastDo: true,
		async content(event, trigger, player) {
			player.removeSkill("twjinglve2");
		},
		group: "twjinglve3"
	},
	twjinglve3: {
		charlotte: true,
		audio: "jinglve",
		trigger: { global: ["useCard", "phaseAfter"] },
		sourceSkill: "twjinglve",
		filter(event, player) {
			if (event.player !== player.storage.twjinglve2) return false;
			const card = player.storage.twjinglve3;
			if (event.name == "useCard") return event.cards?.includes(card);
			return true;
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			if (trigger.name == "useCard") {
				trigger.all_excluded = true;
				trigger.targets.length = 0;
				game.log(trigger.card, "被无效了");
			} else {
				const card = player.storage.twjinglve3;
				player.removeSkill("twjinglve2");
				if ([...ui.cardPile.childNodes, ...ui.discardPile.childNodes].includes(card) || game.hasPlayer((target) => target.getCards("hej").includes(card))) await player.gain(card, ...get.owner(card) ? [get.owner(card), "give"] : ["gain2"]);
			}
		}
	},
	twsbxingshang: {
		audio: "sbxingshang",
		trigger: {
			global: "die",
			player: "phaseUseEnd"
		},
		filter(event, player) {
			if (event.name == "die") return event.player.countCards("hej") > 0;
			return game.hasPlayer((current) => {
				return current.countCards("hej") > current.getHp();
			});
		},
		async cost(event, trigger, player) {
			if (trigger.name != "die") {
				event.result = await player.chooseTarget(`###${get.prompt(event.skill)}###将一名角色区域里的牌数弃置至与其体力值相同`, (card, player, target) => {
					return target.countCards("hej") > target.getHp();
				}).set("ai", (target) => {
					const num = target.countCards("hej") - target.getHp(), player = get.player();
					return num * get.effect(target, { name: "guohe" }, player, player);
				}).forResult();
				return;
			}
			const cards = trigger.player.getCards("hej").slice(0), give_map = /* @__PURE__ */ new Map();
			if (_status.connectMode) game.broadcastAll(function() {
				_status.noclearcountdown = true;
			});
			do {
				const prompt1 = give_map.size > 0 ? "行殇：继续分配剩余牌" : "行殇：是否分配本次弃置的牌？", prompt2 = give_map.size > 0 ? `行殇：将${get.translation(cards)}分配给一名角色` : `行殇：是否令一名角色获得${get.translation(cards)}？`;
				const result = cards.length > 1 ? await player.chooseButtonTarget({
					createDialog: [prompt1, cards],
					selectButton: [1, 1e400],
					cardsx: cards,
					forced: give_map.size > 0,
					source: trigger.player,
					filterTarget(card, player, target) {
						return target != get.event().source;
					},
					ai1(button) {
						return get.value(button.link);
					},
					canHidden: true,
					ai2(target) {
						const player = get.player();
						const card = ui.selected.buttons[0].link;
						if (card) return get.value(card, target) * get.attitude(player, target);
						return 1;
					}
				}).set("allowChooseAll", true).forResult() : await player.chooseTarget(prompt2, (card, player, target) => {
					return target != get.event().source;
				}).set("forced", give_map.size > 0).set("ai", (target) => {
					const att = get.attitude(_status.event.player, target);
					if (_status.event.enemy) return -att;
					else if (att > 0) return att / (1 + target.countCards("h"));
					else return att / 100;
				}).set("source", trigger.player).set("enemy", get.value(cards[0], player, "raw") < 0).forResult();
				if (result?.bool) {
					if (!result.links?.length) result.links = cards.slice(0);
					cards.removeArray(result.links);
					const target = result.targets[0], list = give_map.has(target) ? give_map.get(target) : [];
					give_map.set(target, [...list, ...result.links]);
				} else break;
			} while (cards.length > 0);
			if (_status.connectMode) game.broadcastAll(function() {
				delete _status.noclearcountdown;
				game.stopCountChoose();
			});
			const targets = Array.from(give_map.keys()), lose_list = [];
			for (let i of targets) lose_list.add([i, give_map.get(i)]);
			event.result = {
				bool: targets.length > 0,
				targets: targets?.sortBySeat(),
				cost_data: lose_list
			};
		},
		async content(event, trigger, player) {
			if (trigger.name != "die") {
				const target = event.targets[0];
				const discards = target.getDiscardableCards(player, "hej"), num = target.countCards("hej") - target.getHp();
				const result = discards.length > num ? await player.discardPlayerCard(target, num, "hej", true).forResult() : {
					bool: true,
					links: discards
				};
				if (result?.bool && result.links?.length && target.getHp() > 0) {
					const cards = [], num = target.getHp();
					while (cards.length < num) {
						const canUse = result.links.filter((card) => {
							return get.position(card) == "d" && !cards.includes(card) && player.hasUseTarget(card);
						});
						if (!canUse?.length) break;
						const result2 = await player.chooseButton(["行殇：是否使用其中一张牌？", canUse]).set("ai", (button) => {
							return get.player().getUseValue(button.link);
						}).forResult();
						if (result2?.bool) {
							cards.addArray(result2.links);
							const card = result2.links[0];
							if (player.hasUseTarget(card)) await player.chooseUseTarget(card, true, false);
						} else break;
					}
				}
				return;
			}
			await game.loseAsync({
				gain_list: event.cost_data,
				giver: trigger.player,
				animate: "gain2"
			}).setContent("gaincardMultiple");
		}
	},
	twsbfangzhu: {
		audio: "sbfangzhu",
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.source?.isIn() && event.source.getRoundHistory("sourceDamage", (evt) => {
				return evt.player == player;
			}).indexOf(event) == 0;
		},
		async cost(event, trigger, player) {
			const result = await player.chooseButton([get.prompt(event.skill, trigger.source), [[["fengyin", `令其非锁定技失效并获得${get.poptip("twyuanbu")}直到其下个回合结束`], ["gongsun", "令其不能使用或打出当前手牌直到其下个回合结束"]], "textbutton"]]).set("att", get.attitude(player, trigger.source)).set("ai", (button) => {
				if (get.event().att > 0) return 0;
				return Math.random();
			}).forResult();
			if (result?.bool && result.links?.length) event.result = {
				bool: true,
				cost_data: result.links[0]
			};
		},
		logTarget: "source",
		async content(event, trigger, player) {
			const { targets: [target], cost_data, name } = event, skill = `${name}_${cost_data}`, phase = trigger.getParent("phase");
			target.addSkill(skill);
			if (cost_data == "fengyin") {
				target.addAdditionalSkills(skill, "twyuanbu");
				target.markAuto(skill, [phase]);
			} else {
				target.markAuto(skill, [[phase, target.getCards("h")]]);
				target.addGaintag(target.getCards("h"), "twsbfangzhu");
			}
		},
		ai: {
			maixie_defend: true,
			effect: { target(card, player, target) {
				if (player.hasSkillTag("jueqing", false, target)) return [1, -1];
				return .8;
			} }
		},
		group: "twsbfangzhu_liufang",
		subSkill: {
			liufang: {
				audio: "twsbfangzhu",
				trigger: { global: "phaseBegin" },
				filter(event, player) {
					if (player.hasSkill("twsbfangzhu_used")) return false;
					return game.countPlayer(() => true) >= 3;
				},
				async cost(event, trigger, player) {
					event.result = await player.chooseTarget(get.prompt(event.skill), "每轮限一次，你可令一名角色与其下家交换座次（不能包含当前回合角色）", (card, player, target) => {
						if (!_status.currentPhase) return true;
						const cannot = _status.currentPhase;
						return target != cannot && target != cannot.getPrevious();
					}).set("ai", (target) => {
						const player = get.player(), targetx = target.getNext();
						let eff = -get.attitude(player, target);
						if (targetx?.isIn()) eff += get.attitude(player, targetx);
						return eff;
					}).forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0], targetx = target.getNext();
					player.addTempSkill("twsbfangzhu_used", { global: "roundStart" });
					game.broadcastAll(function(target1, target2) {
						game.swapSeat(target1, target2);
					}, target, targetx);
				}
			},
			used: { charlotte: true },
			fengyin: {
				init: function(player, skill) {
					player.addSkillBlocker(skill);
					player.addTip(skill, "放逐 远步");
				},
				onremove: function(player, skill) {
					player.removeSkillBlocker(skill);
					player.removeTip(skill);
					player.setStorage(skill, []);
				},
				trigger: { player: "phaseEnd" },
				async cost(event, trigger, player) {
					const list = player.getStorage(event.skill);
					if (list.length && list.some((phase) => phase == trigger)) player.setStorage(event.skill, list.filter((phase) => phase == trigger));
					else player.removeSkill(event.skill);
				},
				charlotte: true,
				skillBlocker: function(skill, player) {
					return !lib.skill[skill].persevereSkill && !lib.skill[skill].charlotte && !get.is.locked(skill, player);
				},
				mark: true,
				intro: {
					markcount: () => null,
					content: function(storage, player, skill) {
						var list = player.getSkills(null, false, false).filter(function(i) {
							return lib.skill.fengyin.skillBlocker(i, player);
						});
						if (list.length) return "失效技能：" + get.translation(list);
						return "无失效技能";
					}
				}
			},
			gongsun: {
				init: function(player, skill) {
					player.addTip(skill, "放逐 限牌");
				},
				onremove: function(player, skill) {
					player.removeTip(skill);
					player.setStorage(skill, []);
					player.removeGaintag("twsbfangzhu");
				},
				trigger: { player: "phaseEnd" },
				async cost(event, trigger, player) {
					const list = player.getStorage(event.skill);
					if (list.length && list.some((list) => list[0] == trigger)) {
						player.setStorage(event.skill, list.filter((list) => list[0] == trigger));
						player.removeGaintag("twsbfangzhu");
						const cards = [];
						for (let i of list) {
							if (i[0] !== trigger) continue;
							cards.addArray(i[1]);
						}
						player.addGaintag(cards, "twsbfangzhu");
					} else player.removeSkill(event.skill);
				},
				charlotte: true,
				mod: {
					cardEnabled(card, player) {
						const cards = [card];
						if (Array.isArray(card.cards)) cards.addArray(card.cards);
						const blocks = [], list = player.getStorage("twsbfangzhu_gongsun");
						for (let i of list) if (Array.isArray(i) && Array.isArray(i[1])) blocks.addArray(i[1]);
						if (cards.containsSome(...blocks)) return false;
					},
					cardSavable(card, player) {
						const cards = [card];
						if (Array.isArray(card.cards)) cards.addArray(card.cards);
						const blocks = [], list = player.getStorage("twsbfangzhu_gongsun");
						for (let i of list) if (Array.isArray(i) && Array.isArray(i[1])) blocks.addArray(i[1]);
						if (cards.containsSome(...blocks)) return false;
					},
					cardRespondable(card, player) {
						const cards = [card];
						if (Array.isArray(card.cards)) cards.addArray(card.cards);
						const blocks = [], list = player.getStorage("twsbfangzhu_gongsun");
						for (let i of list) if (Array.isArray(i) && Array.isArray(i[1])) blocks.addArray(i[1]);
						if (cards.containsSome(...blocks)) return false;
					}
				}
			}
		},
		derivation: "twyuanbu"
	},
	twyuanbu: {
		audio: 2,
		mod: {
			maxHandcard(player, num) {
				return num + Math.min(4, game.countPlayer((current) => current != player));
			},
			globalFrom(from, to, num) {
				return num + Math.min(4, game.countPlayer((current) => current != from));
			},
			globalTo(from, to, num) {
				return num + Math.min(4, game.countPlayer((current) => current != to));
			}
		}
	},
	twsbsongwei: {
		audio: "sbsongwei",
		trigger: { global: "phaseBegin" },
		forced: true,
		zhuSkill: true,
		getPhases() {
			let evts = game.getAllGlobalHistory("everything", (evt) => evt.name == "phase");
			const evt = evts.slice(0).reverse().find((evt) => evt._roundStart);
			if (evt) evts = evts.slice(evts.indexOf(evt));
			return evts.filter((evt) => !evt._cancelled && !evt._finished);
		},
		filter(event, player) {
			if (event.player == player || event.player.group != "wei") return false;
			const evts = get.info("twsbsongwei").getPhases();
			return game.countPlayer((current) => {
				return evts.every((evt) => evt.player != current);
			}) > 0;
		},
		async content(event, trigger, player) {
			const evts = get.info(event.name).getPhases();
			const num = Math.min(3, game.countPlayer((current) => evts.every((evt) => evt.player != current)));
			await player.draw(num);
		}
	},
	twxingshang: {
		getLimit: 9,
		getList: [
			{
				cost: 2,
				prompt: () => "令一名角色复原武将牌",
				filter: () => game.hasPlayer((target) => target.isLinked() || target.isTurnedOver()),
				filterTarget: { filterTarget: (card, player, target) => target.isLinked() || target.isTurnedOver() },
				async content(player, target) {
					if (target.isLinked()) await target.link(false);
					if (target.isTurnedOver()) await target.turnOver(false);
				},
				ai: { result: { target(player, target) {
					let res = 0;
					if (target.isLinked()) res = .3;
					if (target.isTurnedOver()) res += 3.5 * get.threaten(target, player);
					return res;
				} } }
			},
			{
				cost: 2,
				prompt: () => "令一名角色摸" + get.cnNumber(Math.min(5, Math.max(2, game.dead.length))) + "张牌",
				filter: () => true,
				filterTarget: { filterTarget: true },
				async content(player, target) {
					await target.draw(Math.min(5, Math.max(2, game.dead.length)));
				},
				ai: { result: { player(player, target) {
					return get.effect(target, { name: "draw" }, player, player) * Math.min(5, Math.max(2, game.dead.length));
				} } }
			},
			{
				cost: 5,
				prompt: () => "令一名体力上限小于10的角色回复1点体力，增加1点体力上限，随机恢复一个废除的装备栏",
				filter: () => game.hasPlayer((target) => target.maxHp < 10),
				filterTarget: { filterTarget: (card, player, target) => target.maxHp < 10 },
				async content(player, target) {
					await target.recover();
					await target.gainMaxHp();
					let list = Array.from({ length: 13 }).map((_, i) => "equip" + parseFloat(i + 1));
					list = list.filter((i) => target.hasDisabledSlot(i));
					if (list.length) await target.enableEquip(list.randomGet());
				},
				ai: { result: { target(player, target) {
					let res = .2;
					if (target.isHealthy()) res += .4;
					if (Array.from({ length: 5 }).map((_, i) => "equip" + parseFloat(i + 1)).some((i) => target.hasDisabledSlot(i))) res += .3;
					return res + get.recoverEffect(target, target, target) / 16;
				} } }
			},
			{
				cost: 5,
				prompt: () => "获得一名已阵亡角色的武将牌上的所有技能，然后失去〖行殇〗〖放逐〗〖颂威〗",
				filter: () => game.dead.some((target) => target.getStockSkills(true, true).some((i) => get.info(i) && !get.info(i).charlotte)),
				filterTarget: {
					filterTarget(card, player, target) {
						if (!target.isDead()) return false;
						return target.getStockSkills(true, true).some((i) => get.info(i) && !get.info(i).charlotte);
					},
					deadTarget: true
				},
				async content(player, target) {
					await player.changeSkills(target.getStockSkills(true, true).filter((skill) => get.info(skill) && !get.info(skill).charlotte), [
						"twxingshang",
						"twfangzhu",
						"twsongwei"
					]);
				},
				ai: { result: { player(player, target) {
					return [
						"name",
						"name1",
						"name2"
					].reduce((sum, name) => {
						if (!target[name] || !lib.character[target[name]] || name == "name1" && target.name1 == target.name) return sum;
						return sum + get.rank(target[name], true);
					}, 0);
				} } }
			}
		],
		marktext: "颂",
		intro: {
			name: "颂",
			content: "mark"
		},
		audio: "sbxingshang",
		enable: "phaseUse",
		filter(event, player) {
			return get.info("twxingshang").getList.some((effect) => {
				return player.countMark("twxingshang") >= effect.cost && effect.filter(player);
			});
		},
		usable: 2,
		chooseButton: {
			dialog() {
				let dialog = ui.create.dialog("行殇：请选择一项", "hidden");
				const list = get.info("twxingshang").getList.slice();
				dialog.add([list.map((effect) => {
					return [effect, "移去" + effect.cost + "个“颂”标记，" + effect.prompt()];
				}), "textbutton"]);
				return dialog;
			},
			filter(button, player) {
				const effect = button.link;
				return player.countMark("twxingshang") >= effect.cost && effect.filter(player);
			},
			check(button) {
				const player = get.event().player, effect = button.link;
				return Math.max(...game.filterPlayer((target) => {
					const filterTarget = effect.filterTarget.filterTarget;
					if (!filterTarget) return target == player;
					if (typeof filterTarget == "function") return filterTarget(null, player, target);
					return true;
				}).map((target) => {
					game.broadcastAll((effect) => lib.skill["twxingshang_aiSkill"].ai = effect.ai || {}, effect);
					return get.effect(target, "twxingshang_aiSkill", player, player);
				}));
			},
			backup(links, player) {
				const effect = links[0];
				return {
					effect,
					audio: "sbxingshang",
					filterCard: () => false,
					selectCard: -1,
					...effect.filterTarget,
					async content(event, trigger, player) {
						const effect = lib.skill.twxingshang_backup.effect;
						player.removeMark("twxingshang", effect.cost);
						await effect.content(player, ...event.targets);
					},
					ai: effect.ai
				};
			},
			prompt(links, player) {
				const effect = links[0];
				return "###行殇###<div class=\"text center\">移去" + effect.cost + "个“颂”标记，" + effect.prompt() + "</div>";
			}
		},
		ai: {
			order: 6.5,
			result: { player(player) {
				const list = get.info("twxingshang").getList.filter((effect) => {
					return player.countMark("twxingshang") >= effect.cost && effect.filter(player);
				});
				return Math.max(...list.map((effect) => {
					return Math.max(...game.filterPlayer((target) => {
						const filterTarget = effect.filterTarget.filterTarget;
						if (!filterTarget) return target == player;
						if (typeof filterTarget == "function") return filterTarget(null, player, target);
						return true;
					}).map((target) => {
						game.broadcastAll((effect) => lib.skill["twxingshang_aiSkill"].ai = effect.ai || {}, effect);
						return get.effect(target, "twxingshang_aiSkill", player, player);
					}));
				}));
			} }
		},
		group: "twxingshang_gain",
		subSkill: {
			aiSkill: {},
			backup: {},
			gain: {
				audio: "sbxingshang",
				trigger: { global: ["die", "damageEnd"] },
				filter(event, player) {
					if (player.countMark("twxingshang") >= get.info("twxingshang").getLimit) return false;
					return event.name == "die" || !player.getHistory("custom", (evt) => evt.twxingshang).length;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.addMark("twxingshang", Math.min(2, get.info("twxingshang").getLimit - player.countMark("twxingshang")));
					if (trigger.name == "damage") player.getHistory("custom").push({ twxingshang: true });
				}
			}
		}
	},
	twfangzhu: {
		getList: [
			{
				cost: 1,
				prompt: () => "令一名其他角色于手牌中只能使用基本牌直到其回合结束",
				filter: (player) => get.mode() != "doudizhu" && game.hasPlayer((target) => target != player && !target.getStorage("twfangzhu_ban").includes("basic")),
				filterTarget: { filterTarget: (card, player, target) => target != player && !target.getStorage("twfangzhu_ban").includes("basic") },
				async content(player, target) {
					target.addTempSkill("twfangzhu_ban", { player: "phaseEnd" });
					target.markAuto("twfangzhu_ban", ["basic"]);
					lib.skill.twfangzhu_ban.init(target, "twfangzhu_ban");
				},
				ai: { result: { target(player, target) {
					return -(target.countCards("hs") + 2) / 3;
				} } }
			},
			{
				cost: 2,
				prompt: () => "令一名其他角色于手牌中只能使用锦囊牌直到其回合结束",
				filter: (player) => game.hasPlayer((target) => target != player && !target.getStorage("twfangzhu_ban").includes("trick")),
				filterTarget: { filterTarget: (card, player, target) => target != player && !target.getStorage("twfangzhu_ban").includes("trick") },
				async content(player, target) {
					target.addTempSkill("twfangzhu_ban", { player: "phaseEnd" });
					target.markAuto("twfangzhu_ban", ["trick"]);
					lib.skill.twfangzhu_ban.init(target, "twfangzhu_ban");
				},
				ai: { result: { target(player, target) {
					return -(target.countCards("hs") + 2) / 2;
				} } }
			},
			{
				cost: 3,
				prompt: () => "令一名其他角色于手牌中只能使用装备牌直到其回合结束",
				filter: (player) => get.mode() != "doudizhu" && game.hasPlayer((target) => target != player && !target.getStorage("twfangzhu_ban").includes("equip")),
				filterTarget: { filterTarget: (card, player, target) => target != player && !target.getStorage("twfangzhu_ban").includes("equip") },
				async content(player, target) {
					target.addTempSkill("twfangzhu_ban", { player: "phaseEnd" });
					target.markAuto("twfangzhu_ban", ["equip"]);
					lib.skill.twfangzhu_ban.init(target, "twfangzhu_ban");
				},
				ai: { result: { target(player, target) {
					return -target.countCards("hs") - 2;
				} } }
			},
			{
				cost: 2,
				prompt: () => "令一名其他角色的非Charlotte技能失效直到其回合结束",
				filter: (player) => get.mode() != "doudizhu" && game.hasPlayer((target) => target != player),
				filterTarget: { filterTarget: lib.filter.notMe },
				async content(player, target) {
					target.addTempSkill("twfangzhu_baiban", { player: "phaseEnd" });
				},
				ai: { result: { target(player, target) {
					return -target.getSkills(null, false).filter((i) => get.info(i) && !get.info(i).charlotte).length * get.threaten(target, player);
				} } }
			},
			{
				cost: 2,
				prompt: () => "令一名其他角色不能响应另一名角色使用的牌直到其回合结束",
				filter(player) {
					return game.hasPlayer((target) => {
						if (target !== player) return game.hasPlayer((current) => {
							if (current !== target) return !current.getStorage("twfangzhu_kill").includes(target);
							return false;
						});
						return false;
					});
				},
				filterTarget: {
					filterTarget(card, player, target) {
						return ui.selected.targets.length > 0 || target !== player;
					},
					selectTarget: 2,
					targetprompt: ["被响应", "响应源"],
					multitarget: true
				},
				async content(player, target, source) {
					source.addTempSkill("twfangzhu_kill", { player: "phaseEnd" });
					source.markAuto("twfangzhu_kill", [target]);
				}
			},
			{
				cost: 3,
				prompt: () => "令一名其他角色将武将牌翻面",
				filter: (player) => game.hasPlayer((target) => target != player),
				filterTarget: { filterTarget: lib.filter.notMe },
				async content(player, target) {
					await target.turnOver();
				},
				ai: { result: { target(player, target) {
					return target.isTurnedOver() ? 3.5 : -3.5;
				} } }
			}
		],
		audio: "sbfangzhu",
		enable: "phaseUse",
		filter(event, player) {
			return get.info("twfangzhu").getList.some((effect) => {
				return player.countMark("twxingshang") >= effect.cost && effect.filter(player);
			});
		},
		usable: 1,
		chooseButton: {
			dialog() {
				let dialog = ui.create.dialog("放逐：请选择一项", "hidden");
				const list = get.info("twfangzhu").getList.slice();
				dialog.add([list.map((effect) => {
					return [effect, "移去" + effect.cost + "个“颂”标记，" + effect.prompt()];
				}), "textbutton"]);
				return dialog;
			},
			filter(button, player) {
				const effect = button.link;
				return player.countMark("twxingshang") >= effect.cost && effect.filter(player);
			},
			check(button) {
				const player = get.event().player, effect = button.link;
				return Math.max(...game.filterPlayer((target) => {
					const filterTarget = effect.filterTarget.filterTarget;
					if (!filterTarget) return target == player;
					if (typeof filterTarget == "function") return filterTarget(null, player, target);
					return true;
				}).map((target) => {
					game.broadcastAll((effect) => lib.skill["twxingshang_aiSkill"].ai = effect.ai || {}, effect);
					return get.effect(target, "twxingshang_aiSkill", player, player);
				}));
			},
			backup(links, player) {
				const effect = links[0];
				return {
					effect,
					audio: "sbfangzhu",
					audioname: ["mb_caomao"],
					filterCard: () => false,
					selectCard: -1,
					...effect.filterTarget,
					async content(event, trigger, player) {
						const effect = lib.skill.twfangzhu_backup.effect;
						player.removeMark("twxingshang", effect.cost);
						await effect.content(player, ...event.targets);
					},
					ai: effect.ai
				};
			},
			prompt(links, player) {
				const effect = links[0];
				return "###放逐###<div class=\"text center\">移去" + effect.cost + "个“颂”标记，" + effect.prompt() + "</div>";
			}
		},
		ai: {
			combo: "twxingshang",
			order: 7,
			result: { player(player) {
				const list = get.info("twfangzhu").getList.filter((effect) => {
					return player.countMark("twxingshang") >= effect.cost && effect.filter(player);
				});
				return Math.max(...list.map((effect) => {
					return Math.max(...game.filterPlayer((target) => {
						const filterTarget = effect.filterTarget.filterTarget;
						if (!filterTarget) return target == player;
						if (typeof filterTarget == "function") return filterTarget(null, player, target);
						return true;
					}).map((target) => {
						game.broadcastAll((effect) => lib.skill["twxingshang_aiSkill"].ai = effect.ai || {}, effect);
						return get.effect(target, "twxingshang_aiSkill", player, player);
					}));
				}));
			} }
		},
		subSkill: {
			backup: {},
			baiban: {
				init(player, skill) {
					player.addSkillBlocker(skill);
					player.addTip(skill, "放逐 技能失效");
				},
				onremove(player, skill) {
					player.removeSkillBlocker(skill);
					player.removeTip(skill);
				},
				inherit: "baiban",
				marktext: "逐"
			},
			kill: {
				charlotte: true,
				onremove: true,
				marktext: "放",
				intro: { content: "$不能响应你使用的牌" },
				trigger: { player: "useCard1" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.directHit.addArray(player.getStorage(event.name));
				},
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						return player.getStorage("twfangzhu_kill").includes(arg?.target);
					}
				}
			},
			ban: {
				charlotte: true,
				mark: true,
				marktext: "禁",
				intro: {
					markcount: () => 0,
					content(storage) {
						if (storage.length > 1) return "不能使用手牌";
						return "于手牌中只能使用" + get.translation(storage[0]) + "牌";
					}
				},
				init(player, skill) {
					let storage = player.getStorage(skill);
					if (storage.length) player.addTip(skill, "放逐 限" + (storage.length === 1 ? get.translation(storage[0])[0] : "手牌"));
				},
				onremove(player, skill) {
					player.removeTip(skill);
					delete player.storage[skill];
				},
				mod: {
					cardEnabled(card, player) {
						const storage = player.getStorage("twfangzhu_ban");
						const hs = player.getCards("h"), cards = [card];
						if (Array.isArray(card.cards)) cards.addArray(card.cards);
						if (cards.containsSome(...hs) && (storage.length > 1 || !storage.includes(get.type2(card)))) return false;
					},
					cardSavable(card, player) {
						const storage = player.getStorage("twfangzhu_ban");
						const hs = player.getCards("h"), cards = [card];
						if (Array.isArray(card.cards)) cards.addArray(card.cards);
						if (cards.containsSome(...hs) && (storage.length > 1 || !storage.includes(get.type2(card)))) return false;
					}
				}
			}
		}
	},
	twsongwei: {
		audio: "sbsongwei",
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			if (player.countMark("twxingshang") >= get.info("twxingshang").getLimit) return false;
			return game.hasPlayer((target) => target.group == "wei" && target != player);
		},
		zhuSkill: true,
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			player.addMark("twxingshang", Math.min(get.info("twxingshang").getLimit - player.countMark("twxingshang"), 2 * game.countPlayer((target) => target.group == "wei" && target != player)));
		},
		group: "twsongwei_delete",
		subSkill: { delete: {
			audio: "sbsongwei",
			enable: "phaseUse",
			filter(event, player) {
				if (player.storage.twsongwei_delete) return false;
				return game.hasPlayer((target) => lib.skill.twsongwei.subSkill.delete.filterTarget(null, player, target));
			},
			filterTarget(card, player, target) {
				return target != player && target.group == "wei" && target.getStockSkills(false, true).length;
			},
			skillAnimation: true,
			animationColor: "thunder",
			async content(event, trigger, player) {
				player.storage.twsongwei_delete = true;
				player.awakenSkill(event.name);
				event.target.removeSkills(event.target.getStockSkills(false, true));
			},
			ai: {
				order: 13,
				result: { target(player, target) {
					return -target.getStockSkills(false, true).length;
				} }
			}
		} }
	},
	twkanpo: {
		init(player) {
			if (!player.storage.twkanpo) {
				player.storage.twkanpo = [
					3,
					[],
					[]
				];
				player.markSkill("twkanpo");
			}
		},
		audio: "sbkanpo",
		trigger: { global: "roundStart" },
		filter(event, player) {
			var storage = player.storage.twkanpo;
			return storage[0] || storage[1].length;
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			var storage = player.storage.twkanpo;
			var sum = storage[0];
			storage[1] = [];
			player.markSkill("twkanpo");
			if (!sum) return;
			const list = get.inpileVCardList((info) => {
				if (info[2] == "sha" && info[3]) return false;
				return info[0] != "equip";
			});
			const func = () => {
				const event = get.event();
				event.controls = [ui.create.control([(link) => {
					const evt = get.event();
					if (evt.dialog && evt.dialog.buttons) {
						for (let i = 0; i < evt.dialog.buttons.length; i++) {
							const button = evt.dialog.buttons[i];
							button.classList.remove("selectable");
							button.classList.remove("selected");
							const counterNode = button.querySelector(".caption");
							if (counterNode) counterNode.childNodes[0].innerHTML = ``;
						}
						ui.selected.buttons.length = 0;
						game.check();
					}
				}].concat(["清除选择", "stayleft"]))];
			};
			const closeFunc = () => {
				const event = get.event();
				if (event?.controls) event.controls[0].close();
			};
			if (event.isMine()) func();
			else if (event.isOnline()) event.player.send(func);
			var result = await player.chooseButton(["看破：是否记录至多" + get.cnNumber(sum) + "个牌名？", [list, "vcard"]], [1, sum], false).set("ai", function(button) {
				if (ui.selected.buttons.length >= Math.max(3, game.countPlayer() / 2)) return 0;
				switch (button.link[2]) {
					case "wuxie": return 5 + Math.random();
					case "sha": return 5 + Math.random();
					case "tao": return 4 + Math.random();
					case "jiu": return 3 + Math.random();
					case "lebu": return 3 + Math.random();
					case "shan": return 4.5 + Math.random();
					case "wuzhong": return 4 + Math.random();
					case "shunshou": return 2.7 + Math.random();
					case "nanman": return 2 + Math.random();
					case "wanjian": return 1.6 + Math.random();
					default: return 1.5 + Math.random();
				}
			}).set("filterButton", (button) => {
				return !_status.event.names.includes(button.link[2]);
			}).set("names", storage[2]).set("custom", {
				add: {
					confirm(bool) {
						if (bool != true) return;
						const event = get.event().parent;
						if (event.controls) event.controls.forEach((i) => i.close());
						if (ui.confirm) ui.confirm.close();
						game.uncheck();
					},
					button() {
						if (ui.selected.buttons.length) return;
						const event = get.event();
						if (event.dialog && event.dialog.buttons) for (let i = 0; i < event.dialog.buttons.length; i++) {
							const counterNode = event.dialog.buttons[i].querySelector(".caption");
							if (counterNode) counterNode.childNodes[0].innerHTML = ``;
						}
						if (!ui.selected.buttons.length) {
							const evt = event.parent;
							if (evt.controls) evt.controls[0].classList.add("disabled");
						}
					}
				},
				replace: { button(button) {
					const event = get.event(), sum = event.sum;
					if (!event.isMine()) return;
					if (button.classList.contains("selectable") == false) return;
					if (ui.selected.buttons.length >= sum) return false;
					button.classList.add("selected");
					ui.selected.buttons.push(button);
					let counterNode = button.querySelector(".caption");
					const count = ui.selected.buttons.filter((i) => i == button).length;
					if (counterNode) {
						counterNode = counterNode.childNodes[0];
						counterNode.innerHTML = `×${count}`;
					} else {
						counterNode = ui.create.caption(`<span style="font-size:24px; font-family:xinwei; text-shadow:#FFF 0 0 4px, #FFF 0 0 4px, rgba(74,29,1,1) 0 0 3px;">×${count}</span>`, button);
						counterNode.style.right = "5px";
						counterNode.style.bottom = "2px";
					}
					const evt = event.parent;
					if (evt.controls) evt.controls[0].classList.remove("disabled");
					game.check();
				} }
			}).set("sum", sum).forResult();
			if (result.bool) {
				var names = result.links.map((link) => link[2]);
				storage[0] -= names.length;
				storage[1] = names;
				storage[2] = names;
			} else {
				storage[2] = [];
				if (event.isMine()) closeFunc();
				else if (event.isOnline()) event.player.send(closeFunc);
			}
			player.markSkill("twkanpo");
		},
		marktext: "破",
		intro: {
			markcount(storage) {
				return storage[1].length;
			},
			mark(dialog, content, player) {
				const storage = player.getStorage("twkanpo");
				const sum = storage[0];
				const names = storage[1];
				dialog.addText("剩余可记录" + sum + "次牌名");
				if (player.isUnderControl(true) && names.length) {
					dialog.addText("当前记录牌名：");
					dialog.addSmall([names, "vcard"]);
				}
			}
		},
		group: "twkanpo_kanpo",
		subSkill: { kanpo: {
			audio: "sbkanpo",
			trigger: { global: "useCard" },
			filter(event, player) {
				return event.player != player && player.storage.twkanpo[1].includes(event.card.name);
			},
			prompt2(event, player) {
				return "移除" + get.translation(event.card.name) + "的记录，令" + get.translation(event.card) + "无效";
			},
			check(event, player) {
				var effect = 0;
				if (event.card.name == "wuxie" || event.card.name == "shan") {
					if (get.attitude(player, event.player) < -1) effect = -1;
				} else if (event.targets && event.targets.length) for (var i = 0; i < event.targets.length; i++) effect += get.effect(event.targets[i], event.card, event.player, player);
				if (effect < 0) {
					if (event.card.name == "sha") {
						var target = event.targets[0];
						if (target == player) return !player.countCards("h", "shan");
						else return target.hp == 1 || target.countCards("h") <= 2 && target.hp <= 2;
					} else return true;
				}
				return false;
			},
			logTarget: "player",
			async content(event, trigger, player) {
				player.storage.twkanpo[1].remove(trigger.card.name);
				player.markSkill("twkanpo");
				trigger.targets.length = 0;
				trigger.all_excluded = true;
				player.draw();
			}
		} }
	},
	twshiyi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			if (player == target) return false;
			return target.countCards("h") > 0;
		},
		async content({ target }, trigger, player) {
			const result1 = await player.choosePlayerCard("h", target).set("forced", true).set("visible", true).forResult();
			const result2 = await target.choosePlayerCard("h", player).set("forced", true).set("visible", true).forResult();
			if (result1?.bool) await player.showCards(result1.links);
			if (result2?.bool) await target.showCards(result2.links);
			if (result1?.bool) await player.gain(get.cardPile(function(card) {
				return get.type(card) === get.type(result1.links[0]);
			}), "gain2");
			if (result2?.bool) await target.gain(get.cardPile(function(card) {
				return get.type(card) === get.type(result2.links[0]);
			}), "gain2");
			if (!result1?.bool || !result2?.bool) return;
			if (get.type(result1.links[0]) === get.type(result2.links[0])) await game.asyncDraw([player, target], 2);
			else {
				await player.gain(get.cardPile(function(card) {
					return get.type(card) === get.type(result1.links[0]);
				}), "gain2");
				await target.gain(get.cardPile(function(card) {
					return get.type(card) === get.type(result2.links[0]);
				}), "gain2");
			}
		},
		ai: {
			order: 7,
			result: {
				player: 1,
				target: 1
			}
		}
	},
	twchunhui: {
		audio: 2,
		trigger: { global: "useCardToTargeted" },
		usable: 1,
		filter(event, player) {
			if (player.hp < event.target.hp || get.distance(player, event.target) > 1 || !player.countCards("h")) return false;
			return get.tag(event.card, "damage") && get.type(event.card) == "trick";
		},
		check(event, player) {
			return get.attitude(player, event.target) >= 0;
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const { target } = trigger;
			if (player.countCards("h") && player != target) await target.gainPlayerCard(player, "h", true, "visible");
			player.when({ global: "useCardAfter" }).filter((evt) => evt == trigger.getParent()).step(async () => {
				if (!target.hasHistory("damage", (evt) => evt.card == trigger.card)) await player.draw();
			});
		}
	},
	twfenxian: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		async content(event, trigger, player) {
			const { target } = event;
			let bool = false;
			if ([player, target].some((i) => i.getCards("ej").some((card) => {
				const juedou = get.autoViewAs({ name: "juedou" }, [card]);
				return game.hasPlayer((current) => current != player && target.canUse(juedou, current));
			}))) bool = true;
			const { links } = bool ? await target.chooseButton(["焚险：请选择一项", [[["juedou", `将${get.translation(player)}或你场上的一张牌当做【决斗】对一名除${get.translation(player)}以外的角色使用`], ["huogong", `${get.translation(player)}视为对你使用一张【火攻】`]], "textbutton"]], true).forResult() : { links: ["huogong"] };
			if (links[0] === "huogong") {
				const huogong = get.autoViewAs({
					name: "huogong",
					isCard: true
				});
				if (player.canUse(huogong, target, false)) await player.useCard(huogong, target, false);
			} else {
				const dialog = [`将${get.translation(player)}或你场上的一张牌当做【决斗】对一名除${get.translation(player)}以外的角色使用`];
				for (const i of [player, target].unique().sortBySeat()) if (i.countCards("ej") > 0) dialog.addArray([`${get.translation(i)}场上的牌`, i.getCards("ej")]);
				const { links: cards } = await target.chooseButton(dialog, true).set("filterButton", (button) => {
					const { link: card } = button;
					const player = get.player();
					const target = get.event().getParent().player;
					const juedou = get.autoViewAs({ name: "juedou" }, [card]);
					return game.hasPlayer((current) => current != target && player.canUse(juedou, current));
				}).forResult();
				await target.chooseUseTarget({
					name: "juedou",
					isCard: true
				}, cards, true).set("targetx", player).set("filterTarget", function(card, player, target) {
					var evt = _status.event;
					if (_status.event.name == "chooseTarget") evt = evt.getParent();
					if (target === evt.targetx) return false;
					return lib.filter.filterTarget(card, player, target);
				});
			}
		},
		ai: {
			order: 7,
			result: { target: -1 }
		}
	},
	twjuyan: {
		audio: 2,
		trigger: { source: "damageSource" },
		filter(event, player) {
			return event.hasNature("fire");
		},
		forced: true,
		async content(event, trigger, player) {
			await player.draw();
			await trigger.player.loseMaxHp();
		}
	},
	twchihui: {
		audio: 2,
		audioname: ["huan_caoang_shadow"],
		trigger: { global: "phaseBegin" },
		filter(event, player) {
			return event.player != player && player.hasEnabledSlot();
		},
		async cost(event, trigger, player) {
			const { player: target } = trigger, equips = Array.from({ length: 5 }).map((_, i) => [i + 1, get.translation(`equip${i + 1}`)]).filter((i) => player.hasEnabledSlot(`equip${i[0]}`));
			const { bool, links } = await player.chooseButton(2, [
				"炽灰：请选择你要废除的装备栏和相应操作",
				"<div class=\"text center\">即将废除的装备栏</div>",
				[equips, "tdnodes"],
				`<div class="text center">对${get.translation(target)}执行的操作</div>`,
				[[["discard", `弃置其牌`], ["equip", `置入装备牌`]], "tdnodes"]
			]).set("filterButton", (button) => {
				const { link } = button, { player, target } = get.event();
				if (Boolean(ui.selected.buttons.length) == (typeof link == "number")) return false;
				if (ui.selected.buttons.length) return link == "equip" || target.countDiscardableCards(player, "hej");
				return true;
			}).set("ai", (button) => {
				const { link } = button, { player, target, list } = get.event();
				let att = get.attitude(player, target);
				if (att < 0) att = -Math.sqrt(-att);
				else att = Math.sqrt(att);
				const eff = att * lib.card.guohe.ai.result.target(player, target);
				if (!ui.selected.buttons.length) {
					const bool = player.hasSkill("twfuxi");
					const getVal = (num) => {
						const card = player.getEquip(`equip${num}`);
						if (card) {
							const val = get.value(card);
							if (val > 0) return 0;
							return 5 - val;
						}
						switch (num) {
							case "3": return 4.5;
							case "4": return 4.4;
							case "5": return 4.3;
							case "2": return (3 - player.hp) * 1.5;
							case "1":
								if (game.hasPlayer((current) => (get.realAttitude || get.attitude)(player, current) < 0 && get.distance(player, current) > 1) && !bool) return 0;
								return bool ? 4.9 : 3.2;
						}
					};
					list.sort((a, b) => getVal(b) - getVal(a));
					if (link == list[0]) return 1;
					return 0;
				}
				if (link == "discard" && eff < 0) return 0;
				if ((att < 0 || target.isMaxEquip()) && link == "equip") return 0;
				return 1;
			}).set("target", target).set("list", equips.map((i) => i[0])).forResult();
			event.result = {
				bool,
				cost_data: links
			};
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const { player: target } = trigger, { cost_data: links } = event;
			await player.disableEquip(`equip${links[0]}`);
			if (links[1] == "discard") {
				if (target.countDiscardableCards(player, "hej")) await player.discardPlayerCard(target, "hej", true);
			} else {
				const equip = get.cardPile2((card) => get.subtype(card) == `equip${links[0]}`);
				if (equip) {
					await target.equip(equip);
					await game.delayx();
				}
			}
			await player.loseHp();
			const num = player.getDamagedHp();
			if (num) await player.draw(Math.min(2, num));
		}
	},
	twfuxi: {
		audio: 2,
		persevereSkill: true,
		trigger: { player: ["dying", "disableEquipAfter"] },
		filter(event, player) {
			return event.name == "dying" || !player.hasEnabledSlot();
		},
		async cost(event, trigger, player) {
			const { bool, links } = await player.chooseButton([get.prompt(event.name.slice(0, -5)), [[
				["twchihui", `保留〖炽灰〗直到下次退幻`],
				["draw", `摸牌至体力上限`],
				["enable", `恢复所有装备栏`]
			], "textbutton"]]).set("filterButton", (button) => {
				const { link } = button, player = get.player();
				if (link == "draw" && player.countCards("h") >= player.maxHp) return false;
				if (link == "enable" && player.hasEnabledSlot()) return false;
				return true;
			}).set("ai", (button) => {
				const { link } = button, player = get.player();
				if (player.getAllHistory("useSkill", (evt) => evt.skill == "twfuxi")?.lastItem?.twfuxi_num == 2 && player.maxHp <= 2 && ui.selected.buttons.length) return 0;
				if (link == "enable") return 5;
				if (link == "draw") return 5 - player.countCards("h");
				return 1;
			}).set("selectButton", [1, 2]).forResult();
			event.result = {
				bool,
				cost_data: links
			};
		},
		async content(event, trigger, player) {
			const { cost_data: choices } = event, num = choices.length, history = player.getAllHistory("useSkill", (evt) => evt.skill == event.name);
			const skills = ["twchihui", "twfuxi"];
			if (history.length) history[history.length - 1][event.name + "_num"] = num;
			if (choices.includes("twchihui")) {
				game.log(player, "选择了", "#y选项一");
				skills.remove("twchihui");
			}
			if (choices.includes("draw")) {
				game.log(player, "选择了", "#y选项二");
				await player.drawTo(Math.min(player.maxHp, 5));
			}
			if (choices.includes("enable")) {
				game.log(player, "选择了", "#y选项三");
				const list = Array.from({ length: 5 }).map((_, i) => `equip${i + 1}`).filter((i) => player.hasDisabledSlot(i));
				await player.enableEquip(list);
			}
			await player.recoverTo(player.maxHp);
			player.changeSkin({ characterName: "huan_caoang" }, "huan_caoang_shadow");
			await player.changeSkills([
				"twhuangzhu",
				"twliyuan",
				"twjifa"
			], skills);
		},
		derivation: [
			"twhuangzhu",
			"twliyuan",
			"twjifa"
		]
	},
	twhuangzhu: {
		audio: 2,
		audioname: ["huan_caoang_shadow"],
		trigger: { player: ["phaseZhunbeiBegin", "phaseUseBegin"] },
		filter(event, player) {
			if (event.name == "phaseZhunbei") return player.hasDisabledSlot();
			return player.getStorage("twhuangzhu_effect").length && player.hasDisabledSlot();
		},
		async cost(event, trigger, player) {
			if (trigger.name == "phaseZhunbei") {
				const list = Array.from({ length: 5 }).map((_, i) => `equip${i + 1}`).filter((i) => player.hasDisabledSlot(i)).concat(["cancel2"]);
				const { control } = await player.chooseControl(list).set("prompt", "煌烛：选择一个已废除装备栏的类别").set("prompt2", "从牌堆或弃牌堆中随机获得一张对应副类别的装备牌，并记录其牌名").set("ai", () => {
					return get.event().controls.filter((i) => i !== "cancel2").randomGet();
				}).forResult();
				event.result = {
					bool: control != "cancel2",
					cost_data: control
				};
			} else {
				const storage = player.getStorage("twhuangzhu_effect");
				const storage2 = player.getStorage("twhuangzhu_equip").slice().map((equip) => equip[2]);
				let virtualList = {};
				let disabled = [
					1,
					2,
					3,
					4,
					5
				].filter((num) => player.countDisabledSlot(num)).map((num) => "equip" + num);
				for (let i of disabled) virtualList[i] = [];
				if (storage2?.length) {
					for (let i of storage2) if (disabled.includes(get.subtype(i))) virtualList[get.subtype(i)].add(i);
				}
				let chooseList = [];
				chooseList.push("###煌烛###<div class=\"text center\">为至多两个已废除的装备栏选择或替换牌名</div>");
				for (let i of disabled) {
					let str = get.translation(i) + "栏：";
					if (virtualList[i]?.length) str += "已视为装备" + get.translation(virtualList[i]);
					else str += "未视为装备任何牌";
					chooseList.push(str);
					let equips = storage.slice().filter((name) => get.subtypes(name).includes(i));
					let list = [equips, "vcard"];
					if (equips.length) chooseList.push(list);
				}
				const { bool, links } = await player.chooseButton(chooseList, [1, 2]).set("filterButton", (button) => {
					if (get.event().storage2.includes(button.link[2])) return false;
					if (ui.selected.buttons.length) {
						if (get.subtype(ui.selected.buttons[0].link[2]) == get.subtype(button.link[2])) return false;
					}
					return true;
				}).set("storage2", storage2).set("ai", (button) => get.equipValue({ name: button.link[2] }, get.player())).forResult();
				event.result = {
					bool,
					cost_data: links
				};
			}
		},
		async content(event, trigger, player) {
			const { cost_data } = event;
			if (trigger.name == "phaseZhunbei") {
				const equip = get.cardPile((card) => get.subtype(card) == cost_data);
				if (equip) {
					await player.gain(equip, "gain2");
					await game.delayx();
					player.addSkill(event.name + "_effect");
					player.markAuto(event.name + "_effect", [get.name(equip)]);
				}
			} else {
				const equip = event.name + "_equip";
				const subtypes = cost_data.map((name) => get.subtypes(name[2])).flat();
				player.unmarkAuto(equip, player.getStorage(equip).filter((name) => subtypes.some((t) => get.subtypes(name[2]).includes(t))));
				player.addSkill(equip);
				player.markAuto(equip, cost_data);
				player.addAdditionalSkill(equip, player.getStorage(equip).map((name) => lib.card[name[2]]?.skills || []).flat());
				player.addExtraEquip(equip, player.getStorage(equip).map((name) => name[2]), true);
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: { content: "已记录牌名：$" }
			},
			equip: {
				charlotte: true,
				mod: {
					globalFrom(from, to, distance) {
						return distance + from.getStorage("twhuangzhu_equip").reduce((sum, name) => sum + (lib.card[name[2]]?.distance?.globalFrom || 0), 0);
					},
					globalTo(from, to, distance) {
						return distance + to.getStorage("twhuangzhu_equip").reduce((sum, name) => sum + (lib.card[name[2]]?.distance?.globalTo || 0), 0);
					},
					attackRange(from, distance) {
						return distance - from.getStorage("twhuangzhu_equip").reduce((sum, name) => sum + (lib.card[name[2]]?.distance?.attackFrom || 0), 0);
					},
					attackTo(from, to, distance) {
						return distance + to.getStorage("twhuangzhu_equip").reduce((sum, name) => sum + (lib.card[name[2]]?.distance?.attackTo || 0), 0);
					}
				},
				onremove(player, skill) {
					player.removeAdditionalSkill(skill);
				},
				intro: {
					markcount: "expansion",
					mark(dialog, storage = []) {
						if (!storage.length) return "当前未视为装备任意牌";
						dialog.addText("当前视为装备");
						dialog.addSmall([storage, "vcard"]);
					}
				},
				trigger: { player: "enableEquipEnd" },
				filter(event, player) {
					if (!event.slots?.length) return false;
					return player.getStorage("twhuangzhu_equip").some((name) => event.slots.some((t) => get.subtypes(name[2]).includes(t)));
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const skill = event.name;
					player.unmarkAuto(skill, player.getStorage(skill).filter((name) => trigger.slots.some((t) => get.subtypes(name[2]).includes(t))));
					const storage = player.getStorage(skill);
					if (!storage.length) {
						player.removeExtraEquip(skill);
						player.removeSkill(skill);
					} else {
						player.addExtraEquip(skill, storage.map((name) => name[2]), true);
						player.addAdditionalSkill(skill, storage.map((name) => lib.card[name[2]]?.skills || []).flat());
					}
				}
			}
		}
	},
	twliyuan: {
		audio: 2,
		audioname: ["huan_caoang_shadow"],
		mod: {
			targetInRange(card) {
				if (card.storage?.twliyuan) return true;
			},
			cardUsable(card, player, num) {
				if (card.storage?.twliyuan) return 1e400;
			}
		},
		enable: ["chooseToUse", "chooseToRespond"],
		filterCard(card, player) {
			return get.subtypes(card).some((i) => player.hasDisabledSlot(i));
		},
		locked: false,
		viewAs: {
			name: "sha",
			storage: { twliyuan: true }
		},
		filter(event, player) {
			return player.countCards("hes", (card) => get.subtypes(card).some((i) => player.hasDisabledSlot(i)));
		},
		position: "hes",
		async precontent(event, trigger, player) {
			event.getParent().addCount = false;
		},
		prompt: "将一张与你已废除的装备栏对应副类别的装备牌当【杀】使用或打出",
		check(card) {
			const val = get.value(card);
			if (_status.event.name == "chooseToRespond") return 1 / Math.max(.1, val);
			return 6 - val;
		},
		group: "twliyuan_effect",
		subSkill: { effect: {
			audio: "twliyuan",
			audioname: ["huan_caoang_shadow"],
			trigger: { player: ["useCard", "respond"] },
			filter: (evt) => evt.skill == "twliyuan",
			forced: true,
			popup: false,
			async content(event, trigger, player) {
				player.draw();
			}
		} }
	},
	twjifa: {
		audio: 2,
		trigger: { player: "dying" },
		forced: true,
		async content(event, trigger, player) {
			const num = player.getAllHistory("useSkill", (evt) => evt.skill == "twfuxi")?.lastItem?.twfuxi_num;
			if (num > 0) await player.loseMaxHp(num);
			const { control } = await player.chooseControl(["twhuangzhu", "twliyuan"]).set("prompt", "选择保留的技能").set("ai", () => {
				return get.event().controls.randomGet();
			}).forResult();
			await player.recoverTo(player.maxHp);
			player.changeSkin({ characterName: "huan_caoang" }, "huan_caoang");
			await player.changeSkills(["twchihui", "twfuxi"], [
				"twhuangzhu",
				"twliyuan",
				"twjifa"
			].remove(control));
		}
	},
	twchenxun: {
		audio: 2,
		trigger: { global: "roundStart" },
		filter(event, player) {
			return game.hasPlayer((current) => player.canUse({
				name: "juedou",
				isCard: true
			}, current));
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget(get.prompt(event.name.slice(0, -5)), (card, player, target) => {
				return player.canUse({
					name: "juedou",
					isCard: true
				}, target);
			}, "视为对一名角色使用一张【决斗】").set("ai", (target) => {
				const player = get.player();
				let eff = get.effect(target, { name: "juedou" }, player, player), shas = target.mayHaveSha(player, "respond", null, "count") - player.mayHaveSha(player, "respond", null, "count"), att = get.attitude(player, target);
				if (shas > 0) eff += get.effect(player, { name: "losehp" }, player, player);
				else if (att <= 0) eff += get.effect(player, { name: "draw" }, player, player);
				return eff;
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0], juedou = get.autoViewAs({
				name: "juedou",
				isCard: true,
				storage: { twchenxun: true }
			});
			if (!player.canUse(juedou, target)) return;
			await player.useCard(target, juedou);
			if (target.hasHistory("damage", (evt) => evt.getParent(3) == event)) {
				await player.draw();
				const targetsx = game.filterPlayer((current) => {
					if (!player.canUse({
						name: "juedou",
						isCard: true
					}, current)) return false;
					return !player.getRoundHistory("useSkill", (evt) => evt.skill == "twchenxun").map((evt) => evt.targets[0]).includes(current);
				});
				if (!targetsx.length) return;
				const { targets } = await player.chooseTarget(get.prompt("twchenxun"), (card, player, target) => {
					return get.event().targetsx.includes(target);
				}, "视为对一名本轮未以此法选择过的角色使用一张【决斗】").set("ai", (target) => {
					const player = get.player();
					let eff = get.effect(target, { name: "juedou" }, player, player), shas = target.mayHaveSha(player, "respond", null, "count") - player.mayHaveSha(player, "respond", null, "count"), att = get.attitude(player, target);
					if (shas > 0) eff += get.effect(player, { name: "losehp" }, player, player);
					else if (att <= 0) eff += get.effect(player, { name: "draw" }, player, player);
					return eff;
				}).set("targetsx", targetsx).forResult();
				if (targets?.length) await player.useSkill("twchenxun", targets);
			} else await player.loseHp();
		}
	},
	twzenhui: {
		audio: "xinzenhui",
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			if (event.targets.length !== 1) return false;
			const card = event.card;
			if (card.name !== "sha" && (get.type(card, null, false) !== "trick" || get.color(card, false) !== "black")) return false;
			if (!player.isPhaseUsing() || player.hasSkill("twzenhui2")) return false;
			return game.hasPlayer((current) => current !== player && current !== event.target && lib.filter.targetEnabled2(card, player, current) && lib.filter.targetInRange(card, player, current));
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget({
				prompt: get.prompt2(event.skill),
				filterTarget: (card, player, target) => {
					if (player === target) return false;
					const evt = _status.event.getTrigger();
					return !evt.targets.includes(target) && lib.filter.targetEnabled2(evt.card, player, target) && lib.filter.targetInRange(evt.card, player, target);
				},
				ai: (target) => {
					const trigger = _status.event.getTrigger();
					const player = _status.event.player;
					return Math.max(target.hasGainableCards(player, "hej") ? get.effect(target, { name: "shunshou" }, player, player) : 0, get.effect(target, trigger.card, player, player));
				}
			}).forResult();
		},
		async content(event, trigger, player) {
			player.addTempSkill("twzenhui2", "phaseUseAfter");
			const target = event.targets[0];
			const str = get.translation(target);
			event.target = target;
			let index = 0;
			if (target.hasGainableCards(player, "hej")) index = (await player.chooseControl({
				choiceList: [`令${str}也成为${get.translation(trigger.card)}的目标`, `获得${str}区域里的一张牌，然后${str}成为${get.translation(trigger.card)}的使用者`],
				ai: () => {
					const trigger = _status.event.getTrigger();
					const player = _status.event.player;
					const target = _status.event.getParent().target;
					return (target.hasGainableCards(player, "hej") ? get.effect(target, { name: "shunshou" }, player, player) : 0) > get.effect(target, trigger.card, player, player) ? 1 : 0;
				}
			}).forResult()).index;
			if (index === 1) {
				trigger.untrigger();
				trigger.getParent().player = target;
				game.log(target, "成为了", trigger.card, "的使用者");
				await player.gainPlayerCard({
					target,
					forced: true,
					position: "hej"
				});
			} else {
				game.log(target, "成为了", trigger.card, "的额外目标");
				trigger.getParent().targets.push(target);
			}
		}
	},
	twzenhui2: { charlotte: true },
	twfuman: {
		group: "twfuman_draw",
		audio: "fuman",
		inherit: "fuman",
		filterTarget(card, player, target) {
			if (target == player) return false;
			return !player.getStorage("twfuman_used").includes(target);
		},
		filter(event, player) {
			return player.countCards("h") > 0 && game.hasPlayer(function(current) {
				return lib.skill.twfuman.filterTarget(null, player, current);
			});
		},
		async content(event, trigger, player) {
			const { cards, target } = event;
			player.addTempSkill(`${event.name}_used`, "phaseChange");
			player.markAuto(`${event.name}_used`, target);
			const next = player.give(cards, target);
			next.gaintag.add(event.name);
			await next;
			target.addSkill(`${event.name}2`);
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				intro: { content: `已发动过的目标：$` }
			},
			draw: {
				audio: "fuman",
				trigger: { global: ["useCardAfter", "respondAfter"] },
				filter(event, player) {
					return event.player.getHistory("lose", function(evt) {
						if ((evt.relatedEvent || evt.getParent()) != event) return false;
						for (var i in evt.gaintag_map) if (evt.gaintag_map[i].includes("twfuman")) return true;
						return false;
					}).length;
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					player.draw(trigger.player.getHistory("sourceDamage", (evt) => {
						return evt.card === trigger.card;
					}).length ? 2 : 1);
				}
			}
		}
	},
	twfuman2: {
		charlotte: true,
		mod: {
			aiOrder(player, card, num) {
				if (get.itemtype(card) == "card" && card.hasGaintag("twfuman")) return num + 1;
			},
			cardname(card, player) {
				if (get.itemtype(card) == "card" && card.hasGaintag("twfuman")) return "sha";
			}
		}
	},
	twdanji: {
		derivation: ["mashu", "nuzhan"],
		audio: "danji",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			const zhu = get.zhu(player);
			if (zhu?.isZhu && (lib.translate[zhu.name].includes("刘备") || zhu.name2 && lib.translate[zhu.name2].includes("刘备"))) return false;
			return player.countCards("h") > player.hp;
		},
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "water",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			await player.addSkills(["mashu", "nuzhan"]);
			player.addSkill("twdanji_effect");
		},
		subSkill: { effect: {
			charlotte: true,
			mark: true,
			intro: { content: "每回合首次使用转化【杀】结算结束后摸一张牌" },
			audio: "danji",
			trigger: { player: "useCardAfter" },
			filter(event, player) {
				return player.getHistory("useCard", (evt) => evt.card.name === "sha" && evt.cards && evt.cards.length && !event.card.isCard).indexOf(event) === 0;
			},
			forced: true,
			async content(event, trigger, player) {
				await player.draw();
			}
		} }
	},
	twxingbu: {
		audio: "xingbu",
		trigger: { player: "phaseJieshuBegin" },
		frequent: true,
		async content(event, trigger, player) {
			const cards = get.cards(3);
			game.updateRoundNumber();
			await player.showCards(cards, `${get.translation(player)}发动了【星卜】`);
			let num = 0;
			const list = [
				["荧惑守心", "出牌阶段使用【杀】的次数-1"],
				["扶匡东柱", "出牌阶段使用的第一张牌结算完成后，弃置一张牌并摸两张牌"],
				["五星连珠", "摸牌阶段多摸两张牌，出牌阶段使用【杀】的次数+1，跳过弃牌阶段"]
			];
			for (const card of cards) if (get.color(card, false) === "red") num++;
			if (num === 0) num = 1;
			event.num = num;
			const result = await player.chooseTarget({
				prompt: `是否令一名其他角色获得“${list[num - 1][0]}”效果？`,
				prompt2: list[num - 1][1],
				filterTarget: lib.filter.notMe,
				ai: (target) => {
					const player = _status.event.player;
					const num = _status.event.getParent().num;
					const att = get.attitude(player, target);
					switch (num) {
						case 1: return -get.sgn(att) * target.countCards("hs", { name: "sha" }) - 1;
						case 2: return att;
						case 3: return att * (target.hasJudge("lebu") ? 3 : 1);
					}
				}
			}).forResult();
			if (result.bool) {
				player.addExpose(.15);
				const skill = `twxingbu_effect${num}`;
				const target = result.targets[0];
				player.line(target);
				game.log(player, "选择了", target);
				target.popup(skill);
				target.addTempSkill(skill, { player: "phaseAfter" });
				target.addMark(skill, 1, false);
				await game.delayx();
			}
			await game.cardsDiscard(cards);
		},
		subSkill: {
			effect1: {
				charlotte: true,
				onremove: true,
				marktext: "惑",
				intro: { content: "出牌阶段使用【杀】的次数-#" },
				mod: { cardUsable(card, player, num) {
					if (card.name === "sha") return num - player.countMark("twxingbu_effect1");
				} }
			},
			effect2: {
				charlotte: true,
				onremove: true,
				marktext: "匡",
				intro: { content: "出牌阶段使用的第一张牌结算完成后，弃置#张牌并摸#*2张牌" },
				audio: "xingbu",
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					const evt = event.getParent("phaseUse");
					if (!evt || evt.player !== player) return false;
					return player.getHistory("useCard", (evtx) => evtx.getParent("phaseUse") === evt).indexOf(event) < player.countMark("twxingbu_effect2");
				},
				forced: true,
				async content(event, trigger, player) {
					await player.chooseToDiscard({
						selectCard: player.countMark("twxingbu_effect2"),
						position: "he",
						forced: true
					});
					await player.draw(player.countMark("twxingbu_effect2") * 2);
				}
			},
			effect3: {
				charlotte: true,
				onremove: true,
				marktext: "星",
				intro: { content: "摸牌阶段多摸#*2张牌，出牌阶段使用【杀】的次数+#，跳过弃牌阶段" },
				mod: { cardUsable(card, player, num) {
					if (card.name === "sha") return num + player.countMark("twxingbu_effect3");
				} },
				audio: "xingbu",
				trigger: { player: ["phaseDrawBegin2", "phaseDiscardBefore"] },
				filter(event, player) {
					if (event.name === "phaseDiscard") return true;
					return !event.numFixed;
				},
				forced: true,
				async content(event, trigger, player) {
					if (trigger.name === "phaseDiscard") trigger.cancel();
					else trigger.num += player.countMark("twxingbu_effect3") * 2;
				}
			}
		}
	},
	twlifeng: {
		audio: 2,
		enable: "phaseUse",
		usable(skill, player) {
			return 2 + player.countMark(skill + "_used");
		},
		onremove(player, skill) {
			player.removeTip(skill);
		},
		filter(event, player) {
			return player.countDiscardableCards(player, "he") > 1;
		},
		filterCard(card, player) {
			if (!lib.filter.cardDiscardable(card, player, "twlifeng")) return false;
			if (!ui.selected.cards?.length) return true;
			return get.number(card, player) != get.number(ui.selected.cards[0], player);
		},
		selectCard: 2,
		position: "he",
		filterTarget(card, player, target) {
			if (ui.selected.cards.length < 2) return false;
			let cards = ui.selected.cards, num = Math.abs(get.number(cards[0], player) - get.number(cards[1], player));
			return get.distance(target, player) <= num;
		},
		selectTarget: -1,
		multiline: true,
		multitarget: true,
		check(card) {
			return 7 - get.value(card);
		},
		complexSelect: true,
		lose: false,
		discard: false,
		delay: false,
		async content(event, trigger, player) {
			const { cards, targets } = event;
			targets.sortBySeat();
			await player.discard(cards);
			await game.doAsyncInOrder(targets, async (target) => {
				await target.damage({
					source: player,
					num: 1
				});
			});
			const num = Math.abs(get.number(cards[0], player) - get.number(cards[1], player));
			player.addTip(event.name, `${get.translation(event.name)} ${num}`, "phaseAnyAfter");
			const history = player.getHistory("custom");
			const evt = event.getParent("phaseUse");
			history.push({ twlifeng: [evt, num] });
			const lifeng = history.filter((i) => i.twlifeng?.[0] == evt);
			if (lifeng.length > 1 && num > lifeng[lifeng.length - 2].twlifeng[1]) {
				await player.draw();
				player.addTempSkill(event.name + "_used", "phaseAnyAfter");
				player.addMark(event.name + "_used", 1, false);
			}
		},
		group: "twlifeng_effect",
		ai: {
			order: 5,
			result: { target(player, target) {
				return get.damageEffect(target, player, player);
			} }
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true
			},
			effect: {
				trigger: { source: "damageBegin3" },
				filter(event, player) {
					return event.getParent().name == "twlifeng" && event.player.hasCards("h");
				},
				async cost(event, trigger, player) {
					const target = trigger.player, cards = trigger.getParent().cards, num1 = get.number(cards[0]), num2 = get.number(cards[1]);
					event.result = await target.chooseCard({
						prompt: `砺锋：重铸一张手牌，若点数为${num1}或${num2}，则防止此伤害`,
						filterCard: lib.filter.cardRecastable,
						ai(card) {
							const player = get.player();
							if ([get.event().num1, get.event().num2].includes(get.number(card, player))) return 10 - get.value(card);
							return 7 - get.value(card);
						}
					}).set("num1", num1).set("num2", num2).forResult();
					if (event.result?.bool) event.result.cost_data = [num1, num2];
				},
				popup: false,
				async content(event, trigger, player) {
					const target = trigger.player, nums = event.cost_data;
					await target.recast(event.cards);
					if (nums.includes(get.number(event.cards[0], target))) trigger.cancel();
				}
			}
		}
	},
	old_twlifeng: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (!player.countCards("he")) return false;
			let cardx = player.getCards("he").randomGet();
			return player.countCards("he", (card) => get.number(card, player) != get.number(cardx, player));
		},
		filterCard(card, player) {
			if (ui.selected.cards.length) return get.number(card, player) != get.number(ui.selected.cards[0], player);
			return true;
		},
		position: "he",
		selectCard: 2,
		filterTarget(card, player, target) {
			if (ui.selected.cards.length < 2) return false;
			let cards = ui.selected.cards, num = Math.abs(get.number(cards[0], player) - get.number(cards[1], player));
			return get.distance(player, target) <= num;
		},
		check(card) {
			return 7 - get.value(card);
		},
		complexSelect: true,
		async content(event, trigger, player) {
			await event.target.damage();
		},
		group: "old_twlifeng_effect",
		subSkill: { effect: {
			trigger: { source: "damageBegin3" },
			filter(event, player) {
				return event.getParent().name == "old_twlifeng";
			},
			async cost(event, trigger, player) {
				const target = trigger.player, cards = trigger.getParent().cards, num1 = get.number(cards[0]), num2 = get.number(cards[1]);
				if (target.countCards("h")) {
					let max = num1 > num2;
					const result = await target.chooseCard("是否重铸一张手牌？", `若此牌点数位于${num1}和${num2}之间，防止此伤害`).set("ai", (card) => {
						get.event().maxNum;
						const minNum = get.event().minNum;
						if (get.damageEffect(get.player(), get.event().getTrigger().source, get.player()) > 0) return 0;
						if (get.number(card) >= minNum && get.number(card) <= minNum) return 15 - get.value(card);
						return 8 - get.value(card);
					}).set("maxNum", max ? num1 : num2).set("minNum", max ? num2 : num1).forResult();
					event.result = {
						bool: result.bool,
						cards: result.cards
					};
				} else event.result = { bool: (await target.chooseBool("是否摸一张牌？", `若此牌点数位于${num1}和${num2}之间，防止此伤害`).forResult()).bool };
				event.result.cost_data = [num1, num2];
				event.result.skill_popup = false;
			},
			async content(event, trigger, player) {
				let card, nums = event.cost_data, target = trigger.player;
				if (event.cards?.length > 0) {
					await target.recast(event.cards);
					card = event.cards[0];
				} else card = (await target.draw().forResult()).cards?.[0];
				if (nums[0] > nums[1]) nums.reverse();
				if (nums[0] <= get.number(card) && nums[1] >= get.number(card)) {
					trigger.cancel();
					player.tempBanSkill("old_twlifeng");
				}
			}
		} },
		ai: {
			order: 5,
			result: { target(player, target) {
				return get.damageEffect(target, player, player);
			} }
		}
	},
	twniwo: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.hasCards("h") && game.hasPlayer((current) => current != player && current.hasCards("h"));
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget(get.prompt2(event.skill), (card, player, current) => {
				return current != player && current.hasCards("h");
			}).set("ai", (target) => {
				return -get.attitude(get.player(), target) / (target.countCards("h") + 1);
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if ([player, target].some((current) => !current.hasCards("h"))) return;
			const dialog = ["选择你与" + get.translation(target) + "的等量张手牌"];
			if (player.hasCards("h")) {
				dialog.add("你的手牌");
				dialog.add(player.getCards("h"));
			}
			if (target.hasCards("h")) {
				dialog.add(get.translation(target) + "的手牌");
				let hs = target.getCards("h");
				if (player.hasSkillTag("viewHandcard", null, target, true)) dialog.add(hs);
				else dialog.add([hs, "blank"]);
			}
			let result = await player.chooseButton(dialog, true, [2, 1e400]).set("filterOk", () => {
				const buttons = ui.selected.buttons;
				return buttons.filter((i) => get.owner(i.link) == get.player()).length * 2 == buttons.length;
			}).set("cards", (() => {
				let cards = player.getCards("h").slice(0).sort((a, b) => get.value(a) - get.value(b));
				let result = [];
				while (result.length < target.countCards("h")) {
					let card = cards.shift();
					if (card != null && get.value(card) <= 5) result.push(card);
					else break;
				}
				return result.concat(target.getCards("h").randomGets(result.length));
			})()).set("ai", (button) => {
				return get.event().cards.includes(button.link);
			}).forResult();
			if (!result?.links?.length) return;
			const links = result.links;
			result = await player.chooseControl({
				controls: ["选项一", "选项二"],
				choiceList: [`你与${get.translation(target)}本回合无法使用或打出这些牌`, `交换你与${get.translation(target)}选择的牌，然后〖砺锋〗本回合失效`],
				ai: () => get.event().controls.slice().randomGet()
			}).forResult();
			if (typeof result?.control == "string") {
				if (result.control == "选项一") for (const owner of [player, target]) {
					owner.addTempSkill("twniwo_block");
					owner.addGaintag(links.filter((i) => get.owner(i) == owner), "twniwo");
				}
				else {
					await player.swapHandcards(target, links.filter((i) => get.owner(i) == player), links.filter((i) => get.owner(i) == target));
					player.tempBanSkill("twlifeng");
				}
			}
		},
		subSkill: { block: {
			charlotte: true,
			onremove(player) {
				player.removeGaintag("twniwo");
			},
			mod: { cardEnabled2(card) {
				if (get.itemtype(card) == "card" && card.hasGaintag("twniwo")) return false;
			} }
		} }
	},
	twguihan: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer((target) => lib.skill.twguihan.filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return target != player && target.countCards("h");
		},
		selectTarget: [1, 3],
		usable: 1,
		multiline: true,
		multitarget: true,
		async content(event, trigger, player) {
			const card = get.cards(1, true)[0];
			await player.showCards([card], get.translation(player) + "发动了【归汉】");
			let num = 0;
			for (const target of event.targets.sortBySeat()) {
				const result = await target.chooseCard("归汉：将一张" + get.translation(get.type2(card)) + "牌置于牌堆顶，或失去1点体力", (card, player) => {
					return get.type2(card) == get.event().type;
				}).set("type", get.type2(card)).set("ai", (card) => {
					const player = get.player();
					if (get.effect(player, { name: "losehp" }, player, player) > 0) return 0;
					return 7 - get.value(card);
				}).forResult();
				if (!result.bool) await target.loseHp();
				else {
					num++;
					target.$throw(1, 1e3);
					await target.lose(result.cards, ui.cardPile, "insert");
					game.log(target, "将一张牌置于了牌堆顶");
				}
				await game.delayx();
			}
			const { index } = await player.chooseControl().set("choiceList", ["摸" + get.cnNumber(num) + "张牌", "获得牌堆顶第" + get.cnNumber(num) + "张牌下的两张牌"]).set("prompt", "归汉：请选择一项").set("ai", () => {
				const player = get.player(), index = num >= 3 - num ? 0 : 1;
				return player.hasSkillTag("nogain") ? 1 - index : index;
			}).set("num", num).forResult();
			if (index == 0 && num > 0) await player.draw(num);
			else if (ui.cardPile.childElementCount > num) {
				const gains = Array.from(ui.cardPile.childNodes).slice(num, num + 2);
				if (gains.length > 0) await player.gain(gains, "gain2");
			}
		},
		ai: {
			order: 1,
			threaten: 4.5,
			result: { target: -1 }
		}
	},
	twrenxian: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("h", (card) => get.name(card) !== "shan" && get.type(card) === "basic");
		},
		usable: 1,
		filterTarget: lib.filter.notMe,
		filterCard: (card) => get.name(card) !== "shan" && get.type(card) === "basic",
		selectCard: -1,
		lose: false,
		discard: false,
		delay: false,
		position: "h",
		async content(event, trigger, player) {
			const target = event.target;
			await player.give(event.cards, target);
			target.addTempSkill("twrenxian_phase", { player: "twrenxian_phaseAfter" });
			target.markAuto("twrenxian_phase", event.cards);
		},
		ai: {
			order: .01,
			threaten: 4.5,
			result: { target: 1 }
		},
		locked: false,
		mod: { aiOrder(player, card, num) {
			const cards = player.getCards("h", { type: "basic" });
			if (cards.length === 1 && cards.includes(card) && game.hasPlayer((target) => target != player && get.attitude(player, target) > 0)) return 0;
		} },
		subSkill: {
			phase: {
				charlotte: true,
				onremove: true,
				trigger: { global: "phaseAfter" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.insertPhase().set("phaseList", ["phaseUse"]);
					const cardsx = player.getStorage("twrenxian_phase");
					player.when({ global: "phaseBegin" }, false).assign({ firstDo: true }).filter((evt) => evt.skill === "twrenxian_phase").step(async () => {
						player.addTempSkill("twrenxian_mark", "phaseAfter");
						player.markAuto("twrenxian_mark", cardsx);
					}).finish();
				}
			},
			mark: {
				mark: true,
				charlotte: true,
				onremove: true,
				marktext: "令",
				intro: {
					markcount: () => 0,
					content: "执行一个仅有出牌阶段的额外回合"
				},
				mod: {
					cardEnabled(card, player) {
						if ([card].concat(card.cards || []).some((c) => get.itemtype(c) === "card" && !player.getStorage("twrenxian_mark").includes(c))) return false;
					},
					cardSavable(card, player) {
						if ([card].concat(card.cards || []).some((c) => get.itemtype(c) === "card" && !player.getStorage("twrenxian_mark").includes(c))) return false;
					},
					cardUsable(card, player, num) {
						if (card.name == "sha") return 1e400;
					}
				}
			}
		}
	},
	twyanzuo: {
		audio: 2,
		trigger: { global: "damageSource" },
		filter(event, player) {
			if (event.getParent("phase").skill !== "twrenxian_phase") return false;
			const source = event.source;
			return source && source != player && source.group == "shu";
		},
		usable: 2,
		zhuSkill: true,
		forced: true,
		logTarget: "source",
		async content(event, trigger, player) {
			player.draw(2);
		}
	},
	twciyin: {
		audio: 2,
		global: "beOfOneHeart",
		oneHeart: true,
		trigger: { global: "phaseZhunbeiBegin" },
		filter(event, player) {
			const target = event.player;
			return player == target || player.getStorage("beOfOneHeartWith").includes(target);
		},
		async content(event, trigger, player) {
			const num = Math.min(trigger.player.getHp() * 2, 10);
			const cards = get.cards(num, true);
			await player.showCards(cards);
			const gain = cards.filter((card) => ["heart", "spade"].includes(get.suit(card)));
			if (!gain.length) return;
			const { links } = await player.chooseButton(["慈荫：你可以将其中任意张黑桃/红桃牌置于武将牌上", gain], [1, 1e400], "allowChooseAll").set("ai", get.buttonValue).forResult();
			if (!links || !links.length) return;
			const next = player.addToExpansion(links);
			next.gaintag.add("twciyin");
			await next;
		},
		marktext: "荫",
		intro: {
			content: "expansion",
			markcount: "expansion"
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) player.loseToDiscardpile(cards);
		},
		group: "twciyin_heart",
		subSkill: { heart: {
			audio: "twciyin",
			trigger: { player: "addToExpansionAfter" },
			filter(event, player) {
				if (!event.gaintag.includes("twciyin")) return false;
				const limit = game.getAllGlobalHistory("everything", (evt) => evt.name == "twciyin_heart" && evt.player == player).map((evt) => evt.cost_data).flat();
				return !limit.includes("选项一") || !limit.includes("选项二") && player.countCards("h") < player.maxHp;
			},
			getIndex(event, player) {
				const limit = game.getAllGlobalHistory("everything", (evt) => evt.name == "twciyin_heart" && evt.player == player).map((evt) => evt.cost_data).flat();
				return Math.floor(player.getExpansions("twciyin").length / 3) - limit.length;
			},
			async cost(event, trigger, player) {
				const limit = game.getAllGlobalHistory("everything", (evt) => evt.name == "twciyin_heart" && evt.player == player).map((evt) => evt.cost_data).flat();
				const choices = [];
				const choiceList = ["增加1点体力上限并回复1点体力", "将手牌摸至体力上限"];
				if (!limit.includes("选项一")) choices.push("选项一");
				else choiceList[0] = "<span style=\"opacity:0.5;\">" + choiceList[0] + "</span>";
				if (!limit.includes("选项二") && player.countCards("h") < player.maxHp) choices.push("选项二");
				else choiceList[1] = "<span style=\"opacity:0.5;\">" + choiceList[1] + "</span>";
				event.result = {
					bool: true,
					cost_data: [choices.length == 1 ? choices[0] : (await player.chooseControl(choices).set("prompt", get.prompt(event.skill)).set("choiceList", choiceList).set("ai", () => {
						const player = get.player(), num = player.maxHp - player.countCards("h");
						return get.recoverEffect(player, player, player) > get.effect(player, { name: "draw" }, player, player) * num ? "选项一" : "选项二";
					}).forResult()).control]
				};
			},
			async content(event, trigger, player) {
				if (event.cost_data.includes("选项一")) {
					await player.gainMaxHp();
					await player.recover();
				}
				if (event.cost_data.includes("选项二")) await player.drawTo(player.maxHp);
			}
		} }
	},
	twchenglong: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "gray",
		filter(event, player) {
			return game.getAllGlobalHistory("everything", (evt) => evt.name == "twciyin_heart" && evt.player == player).map((evt) => evt.cost_data).flat().length == 2;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const cards = player.getExpansions("twciyin");
			if (cards.length) await player.gain(cards, "gain2");
			await player.removeSkills("twciyin");
			let list = [];
			if (_status.characterlist) {
				for (const name of _status.characterlist) if (["shu", "qun"].includes(lib.character[name][1])) list.push(name);
			} else if (_status.connectMode) list = get.charactersOL((name) => !["shu", "qun"].includes(lib.character[name][1]));
			else list = get.gainableCharacters((info) => ["shu", "qun"].includes(info[1]));
			for (const current of game.players.concat(game.dead)) list.removeArray(get.nameList(current));
			const filter = (skill) => {
				const translation = get.skillInfoTranslation(skill, player);
				if (!translation.length) return false;
				const info = get.info(skill);
				return info && !info.zhuSkill && !info.limited && !info.juexingji && !info.hiddenSkill && !info.charlotte && !info.dutySkill && ["【杀】", "【闪】"].some((str) => get.plainText(translation).includes(str));
			};
			list = list.filter((name) => (lib.character[name][3] || []).some(filter));
			if (!list.length) return;
			const skillList = {};
			list = list.randomGets(4);
			for (const name of list) skillList[name] = (lib.character[name][3] || []).filter(filter).flat();
			if (Object.values(skillList).length) {
				const result = await player.chooseButton({
					createDialog: [[
						[[`成龙：获得其中至多两个技能`], "addNewRow"],
						[list, (item, type, position, noclick, node) => {
							node = ui.create.button(item, "character", position, true);
							lib.setIntro(node);
							return node;
						}],
						[[Object.values(skillList).flat().map((skill) => [skill, get.translation(skill)]), "tdnodes"]],
						[(dialog) => {
							dialog.style.setProperty("top", get.is.phoneLayout() ? "20%" : "25%", "important");
						}, "handle"]
					]],
					forced: true,
					selectButton: [1, 2],
					ai(button) {
						const { link } = button;
						const info = get.info(link);
						if (info?.ai?.neg || info?.ai?.halfneg) return 0;
						return 1 + Math.random();
					}
				}).forResult();
				if (result?.links?.length) await player.addSkills(result.links);
			}
		},
		ai: { combo: "twciyin" }
	},
	twbeiding: {
		audio: 2,
		audioname: ["huan_zhugeliang_shadow"],
		intro: { content: "已记录牌名：$" },
		mod: { targetInRange(card, player, target) {
			if (!player.storage.isInHuan) return;
			if (player.getStorage("twbeiding").map((i) => i[0].name).includes(card.name)) return true;
		} },
		locked: false,
		onremove: true,
		derivation: "twbeidingx",
		group: [
			"twbeiding_record",
			"twbeiding_use",
			"twbeiding_huan"
		],
		subSkill: {
			record: {
				audio: "twbeiding",
				trigger: { global: "phaseZhunbeiBegin" },
				filter(event, player) {
					if (player.storage.isInHuan) return false;
					return player.getHp() > 0 && get.inpileVCardList((info) => {
						if (!["basic", "trick"].includes(info[0])) return false;
						return !player.getStorage("twbeiding").map((i) => i[0].name).includes(info[2]);
					}).length;
				},
				async cost(event, trigger, player) {
					const num = player.getHp(), vcards = get.inpileVCardList((info) => {
						if (!["basic", "trick"].includes(info[0])) return false;
						return !player.getStorage("twbeiding").map((i) => i[0].name).includes(info[2]);
					});
					const { bool, links } = await player.chooseButton([`${get.translation(event.name.slice(0, -5))}：你可以声明并记录至多${get.cnNumber(num)}个未以此法记录的牌名`, [vcards, "vcard"]], [1, num]).set("filterButton", (button) => {
						return !ui.selected.buttons.some((buttonx) => buttonx.link[2] == "sha") || button.link[2] != "sha";
					}).set("ai", (button) => {
						return get.player().getUseValue({
							name: button.link[2],
							nature: button.link[3]
						});
					}).forResult();
					event.result = {
						bool,
						cost_data: links
					};
				},
				async content(event, trigger, player) {
					const names = event.cost_data.map((link) => [{
						name: link[2],
						nature: link[3]
					}]);
					game.log(player, "声明了", "#g" + get.translation(names));
					player.markAuto("twbeiding", names);
					player.markAuto("twbeiding_use", names);
				}
			},
			use: {
				audio: "twbeiding",
				trigger: { global: "phaseDiscardEnd" },
				filter(event, player) {
					if (player.storage.isInHuan) return false;
					const target = _status.currentPhase;
					if (!target || !target.isIn() || event.player != target) return false;
					return player.getStorage("twbeiding_use").length;
				},
				forced: true,
				async content(event, trigger, player) {
					const target = _status.currentPhase, storage = player.getStorage(event.name);
					while (storage.length) {
						const name = storage.shift(), card = get.autoViewAs({
							name: name[0].name,
							nature: name[0].nature,
							isCard: true
						});
						if ((!get.info(card).notarget || !lib.filter.cardEnabled(card, player)) && !player.hasUseTarget(card, false)) continue;
						const { targets } = await player.chooseUseTarget(`请选择${get.translation(card)}的目标，若此牌的目标不包含${get.translation(target)}，则其摸一张牌`, card, true, false, "nodistance").forResult();
						if (!targets.includes(target) && target.isIn()) await target.draw();
					}
					player.storage[event.name] = [];
					player.unmarkSkill(event.name);
				},
				intro: { content: "本回合新增牌名：$" }
			},
			huan: {
				audio: "twbeiding",
				trigger: { player: ["useCard1", "useCardAfter"] },
				filter(event, player, name) {
					if (!player.storage.isInHuan) return false;
					if (!player.getStorage("twbeiding").map((i) => i[0].name).includes(event.card.name)) return false;
					return name == "useCardAfter" || name == "useCard1" && event.addCount !== false;
				},
				forced: true,
				async content(event, trigger, player) {
					if (event.triggername == "useCard1") {
						trigger.addCount = false;
						const stat = player.getStat().card, name = trigger.card.name;
						if (typeof stat[name] == "number") stat[name]--;
					} else {
						await player.draw();
						player.unmarkAuto("twbeiding", player.getStorage("twbeiding").filter((i) => i[0].name == trigger.card.name));
					}
				}
			}
		}
	},
	twjielv: {
		audio: 2,
		audioname: ["huan_zhugeliang_shadow"],
		derivation: "twjielvx",
		group: [
			"twjielv_lose",
			"twjielv_buff",
			"twjielv_huan"
		],
		locked: true,
		ai: { halfneg: true },
		subSkill: {
			lose: {
				audio: "twjielv",
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					if (player.storage.isInHuan) return false;
					return !player.hasHistory("useCard", (evt) => evt.targets?.some((i) => i == event.player));
				},
				forced: true,
				async content(event, trigger, player) {
					await player.loseHp();
				}
			},
			buff: {
				audio: "twjielv",
				trigger: { player: ["loseHpEnd", "damageEnd"] },
				filter(event, player) {
					if (player.storage.isInHuan) return false;
					return player.maxHp < 7 && event.num > 0;
				},
				forced: true,
				getIndex: (event) => event.num,
				async content(event, trigger, player) {
					await player.gainMaxHp();
				}
			},
			huan: {
				audio: "twjielv",
				trigger: { player: "loseMaxHpEnd" },
				filter(event, player) {
					if (!player.storage.isInHuan) return false;
					return event.num > 0 && player.isDamaged();
				},
				forced: true,
				getIndex: (event) => event.num,
				async content(event, trigger, player) {
					await player.recover();
				}
			}
		}
	},
	twhunyou: {
		audio: 2,
		limited: true,
		enable: "chooseToUse",
		filter(event, player) {
			return event.type == "dying" && event.dying == player;
		},
		skillAnimation: true,
		animationColor: "orange",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recoverTo(1);
			player.addTempSkill(event.name + "_buff");
			if (!_status.currentPhase) return;
			player.when({ global: "phaseAfter" }).step(async (event, trigger, player) => {
				player.insertPhase("twhunyou");
				player.storage.isInHuan = true;
				player.changeSkin({ characterName: "huan_zhugeliang" }, "huan_zhugeliang_shadow");
				player.changeSkills(get.info("twhunyou").derivation, ["twhunyou"]);
			});
		},
		derivation: ["twhuanji", "twchanggui"],
		subSkill: { buff: {
			audio: "twhunyou",
			trigger: { player: ["damageBefore", "loseHpBefore"] },
			forced: true,
			charlotte: true,
			async content(event, trigger, player) {
				trigger.cancel();
				game.log(player, "防止此次了" + (trigger.name == "damage" ? "伤害" : "失去体力"));
			},
			ai: {
				nofire: true,
				nothunder: true,
				nodamage: true,
				effect: { target(card, player, target, current) {
					if (get.tag(card, "damage")) return "zeroplayertarget";
				} }
			},
			mark: true,
			intro: { content: "我是无敌的" }
		} },
		ai: {
			order: 1,
			save: true,
			skillTagFilter(player, tag, target) {
				if (player != target || player.storage.twhunyou) return false;
			},
			result: { player: 1 }
		}
	},
	twhuanji: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.getHp() > 0 && get.inpileVCardList((info) => {
				if (!["basic", "trick"].includes(info[0])) return false;
				return !player.getStorage("twbeiding").map((i) => i[0].name).includes(info[2]);
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList((info) => {
					if (!["basic", "trick"].includes(info[0])) return false;
					return !player.getStorage("twbeiding").map((i) => i[0].name).includes(info[2]);
				});
				return ui.create.dialog(get.translation("twhuanji"), [list, "vcard"], "hidden");
			},
			filter(button) {
				return !ui.selected.buttons.some((buttonx) => buttonx.link[2] == "sha") || button.link[2] != "sha";
			},
			check(button, player) {
				return get.player().getUseValue({
					name: button.link[2],
					nature: button.link[3]
				});
			},
			select() {
				return [1, get.player().getHp()];
			},
			backup(links, player) {
				return {
					audio: "twhuanji",
					names: links.map((i) => [{
						name: i[2],
						nature: i[3]
					}]),
					filterCard: () => false,
					selectCard: -1,
					async content(event, trigger, player) {
						const names = lib.skill[event.name].names;
						await player.loseMaxHp();
						game.log(player, "声明了", "#g" + get.translation(names));
						player.markAuto("twbeiding", names);
					}
				};
			},
			prompt(links, player) {
				const names = links.map((i) => i[2]);
				return `减少1点体力上上限并记录${get.translation(names)}`;
			}
		},
		ai: {
			order: 10,
			result: { player(player) {
				if (player.maxHp > 2) return 1;
				return 0;
			} },
			combo: "twbeiding"
		},
		subSkill: { backup: {} }
	},
	twchanggui: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.isMinHp() && player.maxHp != player.getHp();
		},
		forced: true,
		async content(event, trigger, player) {
			const num = player.maxHp - player.getHp();
			await player[num > 0 ? "loseMaxHp" : "gainMaxHp"](Math.abs(num));
			delete player.storage.isInHuan;
			player.changeSkin({ characterName: "huan_zhugeliang" }, "huan_zhugeliang");
			await player.changeSkills(["twhunyou"], get.info("twhunyou").derivation);
		}
	},
	twqinghan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			if (event.name == "useCard" && event.card?.name != "shan") return false;
			return player.countCards("he", { type: "equip" }) && game.hasPlayer((current) => player.canCompare(current, true));
		},
		filterTarget(card, player, target) {
			return player.canCompare(target, true);
		},
		filterCard: { type: "equip" },
		position: "he",
		discard: false,
		lose: false,
		delay: 0,
		check(card) {
			if (get.position(card) != "e") return 10;
			return Math.min(13, get.number(card) + 2) / Math.pow(Math.min(2, get.value(card)), .25);
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseCardTarget({
				filterCard: { type: "equip" },
				position: "he",
				filterTarget(card, player, target) {
					return player.canCompare(target, true);
				},
				prompt: get.prompt2(event.skill),
				ai1(card) {
					if (get.position(card) != "e") return 10;
					return Math.min(13, get.number(card) + 2) / Math.pow(Math.min(2, get.value(card)), .25);
				},
				ai2(target) {
					const player = get.player(), att = get.attitude(player, target);
					const hs = player.getCards("he", { type: "equip" }).sort(function(a, b) {
						return a.number - b.number;
					});
					const ts = target.getCards("h").sort(function(a, b) {
						return a.number - b.number;
					});
					if (!hs.length || !ts.length) return 0;
					if (hs[0].number <= ts[0].number) return -3 * att;
					if (player.countCards("h") >= target.countCards("h")) return -10 * att;
					return -1 * att;
				}
			}).forResult();
		},
		async content(event, trigger, player) {
			const card = event.cards[0], target = event.targets[0];
			const result = await player.chooseToCompare(target).set("fixedResult", { [player.playerid]: card }).forResult();
			const cards = get.inpileVCardList((info) => {
				if (info[0] != "trick") return false;
				return player.canUse({ name: info[2] }, target, false);
			});
			if (result.bool && cards.length) {
				const { links } = await player.chooseButton([`请选择你要对${get.translation(target)}使用的牌`, [cards, "vcard"]]).set("ai", (button) => {
					const player = get.player(), target = get.event().target;
					return get.effect(target, { name: button.link[2] }, player, player);
				}).set("target", target).forResult();
				if (links && links.length) {
					const card = new lib.element.VCard({
						name: links[0][2],
						isCard: true
					});
					await player.useCard(card, target, false);
				}
			}
			if (!result.bool) {
				const card1 = result.player, card2 = result.target;
				await player.gain([card1, card2].filterInD("d"), "gain2");
			}
		},
		ai: {
			order: 4,
			result: { target(player, target) {
				const hs = player.getCards("he", { type: "equip" }).sort(function(a, b) {
					return a.number - b.number;
				});
				const ts = target.getCards("h").sort(function(a, b) {
					return a.number - b.number;
				});
				if (!hs.length || !ts.length) return 0;
				if (hs[0].number <= ts[0].number) return -3;
				if (player.countCards("h") >= target.countCards("h")) return -10;
				return -1;
			} }
		}
	},
	twzhihuan: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return player.getHistory("lose", (evt) => evt.cards2?.length).map((evt) => evt.cards2.map((card) => get.type2(card))).flat().unique().length > 1;
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			const choices = [];
			const choiceList = [`获得${get.translation(target)}装备区一张牌`, `获得并使用一张牌堆或弃牌堆中空置装备栏对应类别的装备牌`];
			if (trigger.player.countGainableCards(player, "e")) choices.push("选项一");
			else choiceList[0] = "<span style=\"opacity:0.5;\">" + choiceList[0] + "</span>";
			if (Array.from({ length: 5 }).map((_, i) => i + 1).some((i) => player.hasEmptySlot(i))) choices.push("选项二");
			else choiceList[1] = "<span style=\"opacity:0.5;\">" + choiceList[1] + "</span>";
			const { control } = await player.chooseControl(choices, "cancel2").set("prompt", get.prompt(event.skill)).set("choiceList", choiceList).set("ai", () => {
				const choices = get.event().controls.slice();
				const player = get.player(), evt = get.event().getTrigger(), target = evt.player;
				const eff = get.damageEffect(target, player, player, evt.nature), att = get.attitude(player, target);
				if (att > 0) {
					if (eff >= 0) return "cancel2";
					return "选项二";
				}
				if (eff <= 0) {
					if (choices.includes("选项一")) return "选项一";
					return "选项二";
				}
				if (target.hp == 1 && att < 0 || evt.num > 1 || player.hasSkill("tianxianjiu") || player.hasSkill("luoyi2") || player.hasSkill("reluoyi2")) return "cancel2";
				if (choices.includes("选项一") && target.countCards("e", (card) => {
					return get.effect(player, card, player, player) > 0;
				})) return "选项一";
				return "选项二";
			}).forResult();
			event.result = {
				bool: control != "cancel2",
				cost_data: control
			};
		},
		async content(event, trigger, player) {
			if (event.cost_data == "选项一") await player.gainPlayerCard(trigger.player, "e", true);
			else for (let i = 1; i < 7; i++) if (player.hasEmptySlot(i)) {
				const sub = "equip" + i, equip = get.cardPile((card) => get.subtype(card, false) == sub && player.hasUseTarget(card));
				if (equip) {
					player.$gain2(equip);
					await game.delayx();
					await player.chooseUseTarget(equip, "nothrow", "nopopup", true);
					break;
				}
			}
		},
		group: "twzhihuan_compare",
		subSkill: { compare: {
			trigger: {
				player: "compare",
				target: "compare"
			},
			filter(event, player) {
				if (!player.getDamagedHp()) return false;
				if (event.player == player) return !event.iwhile;
				return true;
			},
			forced: true,
			async content(event, trigger, player) {
				const num = player.getDamagedHp();
				if (player == trigger.player) {
					trigger.num1 += num;
					if (trigger.num1 > 13) trigger.num1 = 13;
				} else {
					trigger.num2 += num;
					if (trigger.num2 > 13) trigger.num2 = 13;
				}
				game.log(player, "的拼点牌点数+", "#g", num);
			}
		} }
	},
	rexianyuan: {
		audio: "twxianyuan",
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return event.player.hasMark("rexianyuan");
		},
		forced: true,
		locked: false,
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player, str = get.translation(target);
			const num = target.countMark("rexianyuan");
			let choice;
			if (!target.countCards("h")) choice = 1;
			else choice = (await player.chooseControl().set("choiceList", ["观看" + str + "的手牌并将其中至多" + get.cnNumber(num) + "张牌置于牌堆顶", "令" + str + "摸" + get.cnNumber(num) + "张牌"]).set("ai", () => get.attitude(get.player(), get.event().getTrigger().player) > 0 ? 1 : 0).forResult()).index;
			if (typeof choice != "number") return;
			if (choice == 0) {
				const result = await player.choosePlayerCard(target, "h", "visible", [1, num], true, "###仙援###<div class=\"text center\">将其中至多" + get.cnNumber(num) + "张牌置于牌堆顶（先选择的在上）</div>").forResult();
				if (result.bool && result.cards?.length) {
					const cards = result.cards.slice();
					target.$throw(cards.length, 1e3);
					await target.lose(cards, ui.cardPile, "insert");
				}
			} else await target.draw(num);
			if (_status.currentPhase !== player) target.clearMark("rexianyuan");
		},
		limit: 3,
		intro: { content: "mark" },
		group: ["rexianyuan_give", "rexianyuan_gain"],
		subSkill: {
			give: {
				audio: "twxianyuan",
				enable: "phaseUse",
				filter(event, player) {
					return player.hasMark("rexianyuan") && game.hasPlayer((i) => lib.skill.rexianyuan.subSkill.give.filterTarget(null, player, i));
				},
				filterTarget(card, player, target) {
					return target != player && target.countMark("rexianyuan") < lib.skill.rexianyuan.limit;
				},
				prompt: "将“仙援”标记分配给其他角色",
				async content(event, trigger, player) {
					const target = event.target;
					const gives = Array.from({ length: player.countMark("rexianyuan") }).map((_, i) => get.cnNumber(i + 1) + "枚");
					let give;
					if (gives.length == 1) give = 0;
					else give = (await player.chooseControl(gives).set("ai", () => 0).set("prompt", "仙援：将任意枚“仙援”标记分配给" + get.translation(target)).forResult()).index;
					if (typeof give != "number") return;
					give++;
					player.removeMark("rexianyuan", give);
					target.addMark("rexianyuan", give);
				},
				ai: {
					order: 1,
					result: {
						player: 1,
						target(player, target) {
							const sgn = get.sgn(get.attitude(player, target));
							return sgn == 0 ? .5 : sgn * (2 - sgn);
						}
					}
				}
			},
			gain: {
				audio: "twxianyuan",
				trigger: { global: "roundStart" },
				filter(event, player) {
					return player.countMark("rexianyuan") < lib.skill.rexianyuan.limit;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.addMark("rexianyuan", Math.min(2, lib.skill.rexianyuan.limit - player.countMark("rexianyuan")));
				}
			}
		}
	},
	twxianyuan: {
		audio: 2,
		enable: "phaseUse",
		onChooseToUse(event) {
			if (!game.online && event.type == "phase" && !event.twxianyuan) {
				const player = event.player;
				event.set("twxianyuan", player.getRoundHistory("useSkill", (evt) => {
					return evt.skill == "twxianyuan";
				}).reduce((list, evt) => {
					return list.add(evt.targets[0]);
				}, []));
			}
		},
		filter(event, player) {
			return player.countCards("he") && game.hasPlayer((target) => lib.skill.twxianyuan.filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return player != target && !get.event().twxianyuan.includes(target);
		},
		filterCard: true,
		selectCard: [1, 2],
		position: "he",
		check(card) {
			return 5 - get.value(card);
		},
		usable: 3,
		lose: false,
		discard: false,
		delay: 0,
		prompt: "将至多两张牌标记为“仙援”并交给一名本轮未以此法交给其牌的角色",
		async content(event, trigger, player) {
			const { target, cards } = event;
			const ID = player.playerid;
			const skill = "twxianyuan_effect";
			const skillID = `twxianyuan_${ID}`;
			if (!lib.skill[skillID]) game.broadcastAll((skillID) => {
				lib.skill[skillID] = { charlotte: true };
				lib.translate[skillID] = "仙援";
			}, skillID);
			if (!target.storage[skill]) target.storage[skill] = {};
			if (!target.storage[skill][player.playerid]) target.storage[skill][player.playerid] = 0;
			target.storage[skill][player.playerid] += cards.length;
			player.give(cards, target).gaintag.add(skillID);
		},
		ai: {
			order: 1,
			result: { target(player, target) {
				const att = get.attitude(player, target);
				return att * (att > 0 ? 2 : 1);
			} }
		},
		group: ["twxianyuan_effect", "twxianyuan_remove"],
		subSkill: {
			effect: {
				audio: "twxianyuan",
				trigger: { global: "phaseUseBegin" },
				filter(event, player) {
					return event.player.hasCard((card) => card.hasGaintag("twxianyuan_" + player.playerid), "h");
				},
				prompt2(event, player) {
					const num = event.player.storage["twxianyuan_effect"][player.playerid];
					return "观看其手牌并将其中至多" + get.cnNumber(num) + "张牌以任意顺序置于牌堆顶";
				},
				check(event, player) {
					return get.attitude(player, event.player) < 0;
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const target = trigger.player, num = target.storage["twxianyuan_effect"][player.playerid];
					const result = await player.chooseToMove("仙援：将" + get.translation(target) + "的至多" + get.cnNumber(num) + "张牌以任意顺序置于牌堆顶", true).set("list", [[
						get.translation(target) + "的手牌",
						target.getCards("h"),
						"dcsushou_tag"
					], ["牌堆顶"]]).set("filterOk", (moved) => {
						const num = get.event().num;
						return moved[1].length >= 1 && moved[1].length <= num;
					}).set("num", num).set("processAI", (list) => {
						const num = get.event().num;
						let cards = list[0][1], sgn = get.attitude(get.event().player, get.event().getTrigger().player) > 0 ? 1 : -1;
						cards.sort((a, b) => get.value(a) * sgn - get.value(b) * sgn);
						return [cards.slice(sgn > 0 ? 1 : num, cards.length), cards.slice(0, sgn > 0 ? 1 : num)];
					}).forResult();
					if (result.bool) {
						const cards = result.moved[1];
						target.$throw(cards.length, 1e3);
						game.log(target, "的" + get.cnNumber(cards.length) + "张牌被置入了", "#y牌堆顶");
						await target.lose(cards.reverse(), ui.cardPile, "insert");
					}
				}
			},
			remove: {
				audio: "twxianyuan",
				trigger: { player: "phaseBegin" },
				filter(event, player) {
					return game.hasPlayer((target) => target.hasCard((card) => card.hasGaintag("twxianyuan_" + player.playerid), "h"));
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const targets = game.filterPlayer((target) => target.hasCard((card) => card.hasGaintag("twxianyuan_" + player.playerid), "h"));
					const sum = targets.reduce((num, target) => num + target.countCards("h", (card) => card.hasGaintag("twxianyuan_" + player.playerid)), 0);
					for (const target of targets) target.removeGaintag("twxianyuan_" + player.playerid);
					await player.draw(sum);
				}
			}
		}
	},
	twlingyin: {
		audio: 2,
		trigger: { target: "useCardToTarget" },
		filter(event, player) {
			return get.type(event.card) == "trick";
		},
		async content(event, trigger, player) {
			const cards = get.cards(1, true), card = cards[0];
			await player.showCards(cards, get.translation(player) + "发动了【灵隐】");
			if (get.color(card, false) == get.color(trigger.card)) await player.gain(cards, "gain2");
			if (get.suit(card, false) == get.suit(trigger.card)) {
				trigger.getParent().excluded.add(player);
				game.log(trigger.card, "对", player, "无效");
			}
			if (get.color(card, false) != get.color(trigger.card)) {
				await game.cardsDiscard(cards);
				player.$throw(cards);
				game.log(cards, "被置入了弃牌堆");
			}
		}
	},
	twkuiduan: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (event.card.name != "sha" || event.targets.length != 1) return false;
			return player.countCards("h") + event.target.countCards("h") > 0;
		},
		forced: true,
		logTarget: "target",
		async content(event, trigger, player) {
			const targets = [player, trigger.target];
			for (const target of targets) {
				if (!target.countCards("h")) continue;
				target.addSkill("twkuiduan_card");
				target.addGaintag(target.getCards("h").randomGets(2), "twkuiduan_card");
			}
		},
		mod: {
			ignoredHandcard(card, player) {
				if (card.hasGaintag("twkuiduan_card")) return true;
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && card.hasGaintag("twkuiduan_card")) return false;
			}
		},
		group: "twkuiduan_damage",
		subSkill: {
			draw: {
				charlotte: true,
				audio: "twkuiduan",
				forced: true,
				trigger: { global: "damageSource" },
				filter(event, player) {
					return event.card?.storage?.twkuiduan && event.source?.isIn();
				},
				logTarget: "source",
				async content(event, trigger, player) {
					const target = trigger.source;
					if (target?.isIn()) {
						const num = Math.min(5, player.countCards("h", (card) => card.hasGaintag("twkuiduan_card") || get.name(card, player) == "sha"));
						if (num > 0) await target.draw(num);
					}
				}
			},
			damage: {
				audio: "twkuiduan",
				trigger: { player: "phaseJieshuBegin" },
				filter(event, player) {
					return player.hasUseTarget(get.autoViewAs({
						name: "juedou",
						isCard: true
					}), false, false);
				},
				async cost(event, trigger, player) {
					event.result = await player.chooseTarget("溃端：视为对一名其他角色使用一张【决斗】", true, (card, player, target) => {
						return player.canUse(get.autoViewAs({
							name: "juedou",
							isCard: true
						}), target, false, false);
					}).set("ai", (target) => get.effect(target, { name: "juedou" }, get.player(), get.player())).forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					player.addTempSkill("twkuiduan_draw");
					await player.useCard(get.autoViewAs({
						name: "juedou",
						isCard: true,
						storage: { twkuiduan: true }
					}), target, false);
				}
			},
			card: {
				charlotte: true,
				mod: {
					aiOrder(player, card, num) {
						if (get.itemtype(card) == "card" && card.hasGaintag("twkuiduan_card")) return num + 1;
					},
					cardname(card, player) {
						if (get.itemtype(card) == "card" && card.hasGaintag("twkuiduan_card")) return "sha";
					},
					cardnature(card, player) {
						if (get.itemtype(card) == "card" && card.hasGaintag("twkuiduan_card")) return false;
					}
				}
			}
		}
	},
	twjiezhan: {
		audio: 2,
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return event.player != player && player.inRange(event.player);
		},
		check(event, player) {
			if (get.attitude(player, event.player) > 0) return false;
			if (player.getEquip("bagua") || player.getEquip("rw_bagua")) return true;
			if (player.hasSkill("twlongjin", null, null, false) && !player.awakenedSkills.includes("twlongjin")) return true;
			if (player.countCards("hs", "shan") || player.countCards("hs", "sha") && player.hasSkill("ollongdan", null, null, false)) return true;
			return get.effect(player, { name: "draw" }, player, player) + get.effect(event.player, { name: "sha" }, event.player, player);
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.draw();
			const target = trigger.player, sha = get.autoViewAs({
				name: "sha",
				isCard: true
			});
			if (target.canUse(sha, player, false, true)) await target.useCard(sha, player);
		}
	},
	twlongjin: {
		audio: 2,
		trigger: { player: "dying" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "fire",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recoverTo(2);
			const skill = event.name + "_buff";
			player.addSkill(skill);
			await player.addAdditionalSkills(skill, get.info(event.name).derivation);
			player.addMark(skill, 5, false);
		},
		subSkill: { buff: {
			mod: { globalFrom(from, to) {
				return -1e400;
			} },
			charlotte: true,
			intro: { content: "剩余#回合失去〖龙胆〗和〖冲阵〗" },
			trigger: { global: ["phaseBefore", "phaseAfter"] },
			filter(event, player, name) {
				return name == "phaseBefore" || name == "phaseAfter" && !player.countMark("twlongjin_buff");
			},
			forced: true,
			popup: false,
			firstDo: true,
			async content(event, trigger, player) {
				if (event.triggername == "phaseBefore") player.removeMark(event.name, 1, false);
				if (event.triggername == "phaseAfter" && !player.countMark(event.name)) await player.removeAdditionalSkills(event.name);
			}
		} },
		derivation: ["ollongdan", "chongzhen"]
	},
	twguose: {
		audio: 2,
		trigger: { global: [
			"changeHpAfter",
			"gainMaxHpAfter",
			"loseMaxHpAfter"
		] },
		filter(event, player) {
			if ((!event.player || !event.player.isDisabledJudge()) && event.player?.hasJudge("lebu")) return false;
			if (!player.hasCards("he") && (!event.player || !event.player.hasCards("he"))) return false;
			return get.info("twguose").damageStatusChanged(event.player, event);
		},
		damageStatusChanged(player, evt) {
			if (!evt.changedMaxHp) {
				if (evt.changedHp > 0) return !player.isDamaged();
				if (evt.changedHp < 0) return player.hp - evt.changedHp === player.maxHp;
			}
			if (evt.changedMaxHp > 0) return player.maxHp - evt.changedMaxHp === player.getHp();
			if (evt.changedMaxHp < 0) return !player.isDamaged() && evt.changedHp !== evt.changedMaxHp;
			return false;
		},
		async skipDiscard(event, trigger, player) {
			if (event._result.bool === false) player.skip("phaseDiscard");
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			if (target?.hasJudge("lebu")) return;
			event.result = await player.chooseTarget({
				prompt: get.prompt(event.skill, target),
				prompt2: `选择一名角色，将其一张牌当【乐不思蜀】置入${get.translation(target)}的判定区，然后摸两张牌`,
				filterTarget(card, player, target) {
					const targetx = get.event().targetx;
					if (![player, targetx].includes(target)) return false;
					return target.hasCards("he", (cardx) => targetx.canAddJudge(get.autoViewAs({ name: "lebu" }, [cardx])));
				},
				ai(target) {
					const player = get.player();
					const targetx = get.event().targetx;
					const att = get.attitude(player, targetx);
					if (target === player && att >= 0) return Math.random();
					if (att <= 0) return 20 + get.effect(targetx, { name: "lebu" }, player, player);
					else if (targetx.hp <= 1) return 0;
					return Math.random();
				}
			}).set("targetx", target).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (!target.hasCards("he", (card) => trigger.player.canAddJudge(get.autoViewAs({ name: "lebu" }, [card])))) return;
			const result = await player.choosePlayerCard({
				prompt: `选择一张牌当作【乐不思蜀】置入${get.translation(trigger.player)}的判定区`,
				filterButton(button) {
					return get.event().targetx.canAddJudge(get.autoViewAs({ name: "lebu" }, [button.link]));
				},
				target,
				targetx: trigger.player,
				position: "he",
				forced: true,
				ai(button) {
					const player = get.player();
					if (get.event().target !== player) return Math.random();
					else return 6 + (get.color(button.link) === "red" && get.event().att > 0 ? 2 : 0) - get.value(button.link);
				},
				att: get.attitude(player, trigger.player)
			}).forResult();
			if (result?.bool) {
				const card = result.cards[0];
				target.$give(card, trigger.player, false);
				await trigger.player.addJudge({ name: "lebu" }, [card]);
				await player.draw(2);
			}
		},
		group: "twguose_effect",
		global: "twguose_ai",
		subSkill: {
			effect: {
				audio: "twguose",
				trigger: { global: "judgeEnd" },
				filter(event, player) {
					return event.card?.name === "lebu" && !event.result?.bool;
				},
				prompt2(event, player) {
					return `帼色：是否将${get.translation(event.player)}的${get.translation(event.card)}的效果改为跳过弃牌阶段？`;
				},
				check(event, player) {
					return get.attitude(player, event.player) > 0;
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const target = event.targets[0];
					const card = trigger.card;
					target.when("lebuBegin").filter((evt) => evt.getParent() == trigger.getParent()).then(async (event, trigger, player) => {
						trigger.setContent(get.info("twguose").skipDiscard);
					});
					game.log(player, "将", get.translation(card), "改为跳过弃牌阶段");
				}
			},
			ai: { ai: { effect: { target(card, player, target, result2) {
				if (card.name != "lebu") return;
				if (game.hasPlayer((current) => current.hasSkill("twguose") && get.attitude(current, target) > 1)) {
					if (result2 < 0) return [-1, 0];
				}
			} } } }
		}
	},
	twliuli: {
		audio: 2,
		trigger: { global: "useCardToTargeted" },
		filter(event, player) {
			const card = event.card;
			const target = event.target;
			if (!get.is.damageCard(card)) return false;
			return target?.hasCards("ej", (card) => lib.filter.cardDiscardable(card, player, "twliuli") && get.color(card) === "red");
		},
		async cost(event, trigger, player) {
			const target = trigger.target;
			event.result = await player.discardPlayerCard({
				target,
				position: "ej",
				prompt: `流俪：是否弃置${get.translation(target)}场上的一张红色牌，令${get.translation(trigger.card)}对其无效？`,
				filterButton(button) {
					return get.color(button.link) === "red" && lib.filter.cardDiscardable(button.link, get.player(), "twliuli");
				},
				ai(button) {
					return 6 - get.value(button.link);
				}
			}).set("chooseonly", true).forResult();
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const target = trigger.target;
			await target.discard(event.cards).set("discarder", player);
			trigger.getParent().excluded.add(target);
			game.log(trigger.card, "对", target, "无效");
			if (player.isDamaged() === target.isDamaged()) await player.draw(2);
		}
	},
	twdumou: {
		audio: 2,
		trigger: {
			player: ["loseAfter", "gainAfter"],
			global: [
				"equipAfter",
				"addJudgeAfter",
				"gainAfter",
				"loseAsyncAfter",
				"addToExpansionAfter"
			]
		},
		frequent: true,
		filter(event, player) {
			if (!event.getl(player).cards2.length && !event.getg(player).length) return false;
			const rawEvts = game.getAllGlobalHistory("everything", (evt) => {
				return [
					"lose",
					"gain",
					"loseAsync",
					"equip",
					"addJudge",
					"addToExpansion"
				].includes(evt.name);
			});
			return lib.phaseName.some((phase) => {
				const evts = [];
				for (const evt of rawEvts) {
					if (evts.some((evt2) => evt2 == evt.getl(player) || evt2 == evt.getg(player))) continue;
					if (evt.getParent("phase") != event.getParent("phase") || evt.getParent(phase) != event.getParent(phase)) continue;
					if (evt.getl(player)?.cards2?.length || evt.getg(player)?.length) {
						const evt2 = evt.relatedEvent || evt.getParent();
						if (evt2.name === "useCard" && evt2.player === player && get.type(evt2.card, null, false) === "equip") continue;
						evts.push(evt);
					}
				}
				return evts.indexOf(event) === 0;
			});
		},
		async cost(event, trigger, player) {
			const dialog = [["give", "展示牌堆顶的一张牌并令一名角色获得之"]];
			if (game.hasPlayer((current) => current.hasCards("he", (card) => lib.filter.cardRecastable(card, player)))) dialog.push(["recast", "重铸一名角色的三张牌"]);
			const result = await player.chooseButton({
				createDialog: [`###${get.prompt(event.skill)}###<div class='text center'>你可以选择一项…</div>`, [dialog, "textbutton"]],
				ai(button) {
					get.player();
					if (button.link === "give") return Math.random();
					return .9;
				},
				event2: event
			}).forResult();
			if (result?.bool && result.links?.length) event.result = {
				bool: result.bool,
				cost_data: { link: result.links[0] }
			};
		},
		async content(event, trigger, player) {
			const { link } = event.cost_data;
			const targetPrompt = "督鍪：" + (link === "give" ? "展示牌堆顶的一张牌并令一名角色获得之" : "重铸一名角色的三张牌");
			if (link === "recast") {
				const targetResult = await player.chooseTarget({
					filterTarget(card, player, target) {
						return target.hasCards("he", (card) => lib.filter.cardRecastable(card, player));
					},
					prompt: targetPrompt,
					ai(target) {
						const player = get.player();
						if (player.getStorage("twdumou")[1] == get.event().getParent("phase")) return 666 * (target === player.getStorage("twdumou")[0]);
						return get.damageEffect(target, player, player, "fire");
					},
					forced: true
				}).forResult();
				if (!targetResult?.bool || !targetResult.targets?.length) return;
				const thisTarget = targetResult.targets[0];
				const phase = get.copy(event.getParent("phase"));
				if (thisTarget !== player) player.setStorage("twdumou", [thisTarget, phase]);
				if (!targetResult || !thisTarget.countCards("he", (card) => lib.filter.cardRecastable(card, player))) return;
				let cards;
				if (thisTarget.countCards("he", (card) => lib.filter.cardRecastable(card, player)) <= 3) cards = thisTarget.getCards("he", (card) => lib.filter.cardRecastable(card, player));
				else cards = (await player.choosePlayerCard({
					forced: true,
					prompt: "督鍪：重铸该角色的三张牌",
					target: targetResult.targets[0],
					selectButton: 3,
					allowChooseAll: true,
					filterButton(button) {
						return lib.filter.cardRecastable(button.link, get.player());
					},
					ai(button) {
						if (get.event().target === get.player()) return _status.currentPhase === player ? -player.getUseValue(button.link) : -get.value(button.link);
						return Math.random();
					}
				}).forResult())?.cards;
				if (cards?.length) await thisTarget.recast(cards, void 0, (player) => player.draw(cards.length).set("log", false).gaintag = ["twdumou_tag"]);
			} else if (link === "give") {
				const card = get.cards(1);
				if (!card) return;
				await player.showCards(card);
				const targetResult = await player.chooseTarget({
					filterTarget: () => true,
					prompt: `督鍪：令一名角色获得${get.translation(card)}`,
					forced: true,
					ai(target) {
						return target === get.player();
					}
				}).forResult();
				if (targetResult?.targets.length) {
					const next = targetResult.targets[0].gain(card, "gain2");
					next.gaintag = ["twdumou_tag"];
					await next;
				}
			}
		},
		group: "twdumou_losehp",
		subSkill: { losehp: {
			trigger: { global: "phaseEnd" },
			direct: true,
			async content(event, trigger, player) {
				const gainMap = {};
				for (const current of game.filterPlayer()) {
					let num = 0;
					current.getHistory("gain").forEach((evt) => {
						if (evt.gaintag?.includes("twdumou_tag")) num += evt.cards.length;
					});
					gainMap[current.name] = [current, num];
				}
				let maxNum = 0;
				let maxCurrent;
				for (const currentName in gainMap) {
					if (gainMap[currentName][1] === maxNum) maxCurrent = false;
					if (gainMap[currentName][1] > maxNum) {
						maxNum = gainMap[currentName][1];
						maxCurrent = gainMap[currentName][0];
					}
					gainMap[currentName][0].removeGaintag("twdumou_tag");
				}
				if (maxCurrent) {
					player.logSkill("twdumou");
					await maxCurrent.loseHp();
				}
			}
		} }
	},
	twhantian: {
		audio: 2,
		enable: "phaseUse",
		locked: false,
		usable: 1,
		selectCard: -1,
		filterCard: () => false,
		viewAs: {
			name: "huogong",
			isCard: true,
			storage: { twhantian: true }
		},
		ai: {
			fireAttack: true,
			order(item, player) {
				if (!player.hasSkill("twdumou")) return get.order({ name: "huogong" });
				if (!player.getHistory("useSkill", (evt) => {
					return evt.event.getParent("phaseUse").name && evt.event.getParent("phaseUse") === get.event().getParent("phaseUse") && evt.skill === "twdumou";
				}).length) return 0;
				return get.order({ name: "huogong" });
			},
			effect: { player(card, player, target, current) {
				if (!get.tag(card, "fireDamage") || target === player) return 1;
				return [
					1,
					0,
					target.getHistory("gain").length + 1,
					0
				];
			} }
		},
		mod: {
			aiOrder(player, card, num) {
				if (get.suit(card) !== "none" && player.getCards("h", (card2) => get.suit(card2) === get.suit(card)).length < 2) return num - 2;
				if (get.tag(card, "fireDamage")) return num;
				if (player.countCards("h") === player.hp + 1) {
					if (get.type(card) == "equip" && !["equip2", "equip3"].includes(get.subtype(card))) return 0;
					let eff = 6 + player.hp;
					if (!get.tag(card, "gain") && !get.tag(card, "draw")) eff += 3;
					if (player.getUseValue(card) < eff) return 0;
				} else return num;
			},
			aiUseful(player, card, num) {
				if (get.tag(card, "fireDamage") || card.name === "tiesuo") return num + 5;
				else return num;
			}
		},
		group: ["twhantian_effect", "twhantian_fire"],
		subSkill: {
			effect: {
				trigger: { player: "huogongBegin" },
				direct: true,
				filter(event, player) {
					return event.card.storage?.twhantian;
				},
				async content(event, trigger, player) {
					trigger.set("chooseToShow", async (event, player, target) => {
						const position = event.showPosition ?? "h";
						const cards = target.getCards(position);
						if (cards.length === 1) return {
							bool: true,
							cards
						};
						const gained = cards.filter((card) => target.hasHistory("gain", (evt) => evt.cards.includes(card)));
						return target.chooseCard({
							forced: true,
							position,
							prompt: "请选择【火攻】要展示的牌",
							filterCard(card) {
								const { gained } = get.event();
								return !gained.length || gained.includes(card);
							},
							ai(card) {
								return get.event().getRand() < .5 ? Math.random() : get.value(card);
							}
						}).set("gained", gained).forResult();
					});
				}
			},
			fire: {
				forced: true,
				trigger: { source: "damageBegin1" },
				filter(event, player) {
					return event.hasNature("fire");
				},
				async content(event, trigger, player) {
					const target = trigger.player;
					if (!target) return;
					const num = target.getHistory("gain").length;
					game.log("撼天：", target, "受到火焰伤害增加", num, "点");
					trigger.num += num;
				}
			}
		}
	},
	twzongquan: {
		audio: 2,
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		async cost(event, trigger, player) {
			const history = player.getAllHistory("useSkill", (evt) => evt.skill == "twzongquan"), judgeEvent = game.getAllGlobalHistory("everything", (evt) => evt.name == "judge" && evt.player == player && evt.getParent().name == "twzongquan");
			event.result = await player.chooseTarget(get.prompt(event.skill), `选择一名角色，然后你进行判定，并令其执行相应效果` + (history.length > 0 ? `（上次选择的目标：${get.translation(history.at(-1).targets[0])}` : ``) + (judgeEvent.length > 0 ? `；上次判定的结果：${get.translation(judgeEvent.at(-1).result.color)}）` : ``)).set("ai", (target) => {
				const player = get.player(), att = get.attitude(player, target);
				if (player.getAllHistory("useSkill", (evt) => evt.skill == "twzongquan").length) {
					const history = game.getAllGlobalHistory("everything", (evt) => {
						if (evt.name != "judge") return false;
						const evtx = evt.getParent();
						return evtx.name == "twguimou" && evtx.player == player && evtx != trigger.getParent();
					});
					const evt = history[history.length - 1];
					if (evt && evt.getParent().targets[0] == target) {
						const color = evt.color;
						if (color == "black" && att > 0) return 1919810;
						if (color == "red" && att < 0) return 114514;
					}
				}
				return Math.abs(att);
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const next = player.judge((card) => {
				return get.color(card) == "black" ? -2 : 2;
			});
			next.judge2 = (result) => result.bool;
			let result = await next.forResult();
			const history = player.getAllHistory("useSkill", (evt) => evt.skill == "twzongquan"), judgeEvent = game.getAllGlobalHistory("everything", (evt) => evt.name == "judge" && evt.player == player && evt.getParent().name == "twzongquan");
			let num;
			if (history.length > 1 && judgeEvent.length > 1 && target == history.at(-2).targets[0] && result.color != judgeEvent.at(-2).result.color) num = 3;
			else num = 1;
			if (result.color == "red") await target.draw(num);
			else if (result.color == "black" && target.countCards("he")) await target.chooseToDiscard("he", num, true);
			const card = result.card;
			if (get.position(card) != "d") return;
			result = await player.chooseTarget(`纵权：令一名角色获得${get.translation(card)}`, true).set("ai", (target) => {
				const player = get.player();
				let att = get.attitude(player, target);
				if (target.hasSkillTag("nogain")) att /= 10;
				return att;
			}).forResult();
			if (result?.bool && result.targets?.length) {
				const targetx = result.targets[0];
				player.line(targetx, "green");
				await targetx.gain({
					cards: [card],
					animate: "gain2"
				});
			}
		}
	},
	twguimou: {
		audio: 2,
		trigger: { global: "judge" },
		usable: 2,
		popup: false,
		async content(event, trigger, player) {
			const cards = get.bottomCards(4, true);
			let result = await player.chooseButton([get.translation(trigger.player) + "的" + (trigger.judgestr || "") + "判定为" + get.translation(trigger.player.judging[0]) + "，" + get.prompt("twguimou"), cards], true).set("filterButton", (button) => {
				const player = get.player(), card = button.link;
				const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
				if (mod2 != "unchanged") return mod2;
				const mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
				if (mod != "unchanged") return mod;
				return true;
			}).set("ai", (button) => {
				const card = button.link, trigger = get.event().getTrigger();
				const player = get.player(), judging = get.event().judging;
				const result = trigger.judge(card) - trigger.judge(judging) + 1e-5;
				let attitude = get.attitude(player, trigger.player);
				if (trigger.getParent().name == "twzongquan") {
					const target = trigger.getParent().targets[0];
					attitude = get.attitude(player, target);
					const history = game.getAllGlobalHistory("everything", (evt) => {
						if (evt.name != "judge") return false;
						const evtx = evt.getParent();
						return evtx.name == "twzongquan" && evtx.player == player && evtx != trigger.getParent();
					});
					const evt = history[history.length - 1];
					if (evt && evt.getParent().targets[0] == target) {
						if (get.color(card) != evt.color) return 114514 * result * attitude;
					}
				}
				return result * attitude;
			}).set("judging", trigger.player.judging[0]).forResult();
			if (!result?.links || !result.links.length) return;
			const links = result.links;
			cards.removeArray(links);
			await player.respond(links, "twguimou", "highlight", "noOrdering");
			if (trigger.player.judging[0].clone) {
				trigger.player.judging[0].clone.classList.remove("thrownhighlight");
				game.broadcast(function(card) {
					if (card.clone) card.clone.classList.remove("thrownhighlight");
				}, trigger.player.judging[0]);
				game.addVideo("deletenode", player, get.cardsInfo([trigger.player.judging[0].clone]));
			}
			await game.cardsDiscard(trigger.player.judging[0]);
			trigger.player.judging[0] = links[0];
			trigger.orderingCards.addArray(links);
			game.log(trigger.player, "的判定牌改为", links[0]);
			await game.delay(2);
			const next = player.chooseToMove("鬼谋：将卡牌以任意顺序置于牌堆顶");
			next.set("list", [["牌堆顶", cards]]);
			next.set("processAI", (list) => {
				const player = get.player(), target = get.event().getTrigger().name == "phaseZhunbei" ? player : player.next;
				const att = get.sgn(get.attitude(player, target));
				const check = (card) => {
					const judge = player.getCards("j")[cards.length];
					if (judge) return get.judge(judge)(card) * att;
					return player.getUseValue(card) * att;
				};
				const cards = list[0][1].slice(0);
				cards.sort((a, b) => check(b) - check(a));
				return [cards];
			});
			next.set("namex", event.triggername);
			result = await next.forResult();
			if (result?.moved?.[0]?.length) {
				const top = result.moved[0].reverse();
				await game.cardsGotoPile(top, ["top_cards", top], (event, card) => {
					if (event.top_cards.includes(card)) return ui.cardPile.firstChild;
					return null;
				});
			}
		}
	},
	twqiji: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.countCards("h") && game.hasPlayer((current) => player.canUse({
				name: "sha",
				isCard: true
			}, current, false));
		},
		async cost(event, trigger, player) {
			const num = player.getCards("h").map((card) => get.type2(card)).toUniqued().length;
			event.result = await player.chooseTarget(get.prompt(event.skill), `选择一名角色其他角色视为对其使用${get.cnNumber(num)}张无距离限制且不计入次数的【杀】`, (card, player, target) => {
				return player.canUse({
					name: "sha",
					isCard: true
				}, target, false);
			}).set("ai", (target) => {
				const player = get.player();
				const eff = get.effect(target, {
					name: "sha",
					isCard: true
				}, player, player);
				if (target.hasSkill("bagua_skill") || target.hasSkill("rw_bagua_skill") || target.hasSkill("bazhen")) return 0;
				return eff;
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0], sha = get.autoViewAs({
				name: "sha",
				isCard: true,
				storage: { twqiji: true }
			});
			let num = player.getCards("h").map((card) => get.type2(card)).toUniqued().length;
			target.addTempSkill("twqiji_buff", "phaseUseAfter");
			while (target.isIn() && num--) await player.useCard(sha, target, false);
		},
		subSkill: {
			buff: {
				charlotte: true,
				trigger: { global: "useCardToPlayer" },
				filter(event, player) {
					if (!event.card.storage?.twqiji || !event.targets.includes(player)) return false;
					return event.isFirstTarget && game.hasPlayer((current) => current != player && !player.getStorage("twqiji_used").includes(current) && lib.filter.targetEnabled2(event.card, event.player, current));
				},
				async cost(event, trigger, player) {
					event.result = await player.chooseTarget("令一名本回合未以此法选择的角色摸一张牌，然后其可以将此杀转移给自己", (card, player, target) => {
						const event = get.event().getTrigger();
						return target != player && !player.getStorage("twqiji_used").includes(target) && lib.filter.targetEnabled2(event.card, event.player, target);
					}).set("ai", (target) => {
						const player = get.player(), trigger = get.event().getTrigger();
						if (get.attitude(player, target) <= 0 || get.effect(player, trigger.card, trigger.player, player) > 0) return 0;
						if (target.countCards("h", "shan") || target.getEquip(2) || target.hp > player.hp + 1) return 10;
						return get.effect(target, { name: "draw" }, player, player);
					}).forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					player.addTempSkill("twqiji_used");
					player.markAuto("twqiji_used", target);
					await target.draw();
					if (!(await target.chooseBool(`是否将${get.translation(trigger.card)}转移给自己`).set("choice", () => {
						let save = false;
						if (target.countCards("h", "shan") || target.getEquip(2) || player.hp == 1 || target.hp > player.hp + 1) {
							if (!player.countCards("h", "shan") || target.countCards("h") < player.countCards("h")) save = true;
						}
						return save;
					}).forResult())?.bool) return;
					const evt = trigger.getParent();
					evt.triggeredTargets1.remove(player);
					evt.targets.remove(player);
					evt.targets.push(target);
				}
			},
			used: {
				charlotte: true,
				onremove: true,
				intro: { content: "已选择过$" }
			}
		}
	},
	twpiankuang: {
		audio: 2,
		trigger: {
			player: "useCardAfter",
			source: "damageBegin1"
		},
		filter(event, player) {
			if (event.name == "useCard") return event.card.name == "sha" && player == _status.currentPhase && !player.hasHistory("sourceDamage", (evt) => evt.card == event.card);
			return event.card?.name == "sha" && event.getParent().type == "card" && player.hasHistory("sourceDamage", (evt) => evt.card?.name == "sha");
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name == "useCard") {
				player.addTempSkill(event.name + "_effect");
				player.addMark(event.name + "_effect", 1, false);
			} else trigger.num++;
		},
		subSkill: { effect: {
			charlotte: true,
			onremove: true,
			markimage: "image/card/handcard.png",
			intro: { content: "手牌上限-#" },
			mod: { maxHandcard(player, num) {
				return num - player.countMark("twpiankuang_effect");
			} }
		} }
	},
	twshouzhu: {
		audio: 2,
		global: "beOfOneHeart",
		oneHeart: true,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.getStorage("beOfOneHeartWith").some((target) => {
				return target.isIn();
			});
		},
		logTarget(event, player) {
			return player.getStorage("beOfOneHeartWith").filter((target) => {
				return target.isIn();
			});
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const targets = player.getStorage("beOfOneHeartWith").filter((target) => {
				return target.isIn();
			});
			let count = 0;
			for (const current of targets) {
				if (!current.isIn()) continue;
				const { cards } = await current.chooseToGive(`${get.translation(player)}对你发动了【受嘱】`, "作为其的同心角色，是否交给其至多四张牌？", player, "he", [1, 4], "allowChooseAll").set("ai", (card) => {
					if (!get.event().goon) return -get.value(card);
					if (ui.selected.cards.length < 2) return 4.5 + ui.selected.cards.length - get.value(card) + get.player().getUseValue(card) / 5;
					return 0;
				}).set("goon", get.attitude(current, player) > 0).forResult();
				if (cards && cards.length) count += cards.length;
			}
			if (count < 2) return;
			await game.asyncDraw(targets, 2);
			await game.delay();
			targets.unshift(player);
			for (const current of targets) {
				const cards = get.cards(count);
				await game.cardsGotoOrdering(cards);
				const next = current.chooseToMove("allowChooseAll");
				next.set("list", [["牌堆底", cards], ["弃牌堆"]]);
				next.set("prompt", "受嘱：点击排列牌置于牌堆底的顺序，或置入弃牌堆");
				next.set("processAI", (list) => {
					const cards = list[0][1], player = get.player();
					let bottom = [], discard = [];
					cards.sort((a, b) => get.value(b, player) - get.value(a, player));
					while (cards.length) {
						if (get.value(cards[0], player) <= 5) break;
						bottom.unshift(cards.shift());
					}
					discard = cards;
					return [bottom, discard];
				});
				const { moved } = await next.forResult();
				const bottom = moved[0];
				const discard = moved[1];
				if (bottom.length) await game.cardsGotoPile(bottom);
				current.popup(get.cnNumber(bottom.length) + "下");
				game.log(current, "将" + get.cnNumber(bottom.length) + "张牌置于牌堆底");
				if (discard.length) {
					await game.cardsDiscard(discard);
					game.log(current, "将", discard, "置入了弃牌堆");
				}
				await game.delayx();
			}
		}
	},
	beOfOneHeart: {
		trigger: { player: "phaseBegin" },
		filter(event, player) {
			if (!game.hasPlayer((current) => current !== player)) return false;
			return player.getSkills().some((skill) => {
				const info = get.info(skill);
				if (!info || !info.oneHeart) return false;
				return true;
			});
		},
		forced: true,
		ruleSkill: true,
		async content(event, trigger, player) {
			const beOfOneHeartLimit = player.storage.beOfOneHeartLimit || 1;
			const { targets } = await player.chooseTarget("请选择你的“同心”角色", lib.filter.notMe, [1, beOfOneHeartLimit]).set("ai", function(target) {
				const aiCheck = lib.skill.beOfOneHeart.aiCheck.slice();
				let eff = 0;
				while (aiCheck.length) {
					const func = aiCheck.shift();
					if (typeof func !== "function") continue;
					eff += func.apply(this, arguments);
				}
				return eff;
			}).forResult();
			if (!targets || !targets.length) return;
			player.line(targets, "green");
			game.log(player, "选择了", targets, "作为自己的同心角色");
			player.setStorage("beOfOneHeartWith", targets);
			player.markSkill("beOfOneHeart");
			player.when({ player: "phaseBegin" }, false).assign({ firstDo: true }).step(async () => {
				delete player.storage.beOfOneHeartWith;
				player.unmarkSkill("beOfOneHeart");
			}).finish();
			await game.delayx();
		},
		marktext: "❤",
		aiCheck: [(target) => {
			return get.attitude(get.player(), target);
		}],
		intro: {
			name: "同心",
			content(_, player) {
				return `当前同心角色：${get.translation(player.getStorage("beOfOneHeartWith"))}`;
			}
		}
	},
	twdaigui: {
		audio: 2,
		trigger: { player: "phaseUseEnd" },
		filter(event, player) {
			if (!player.countCards("h")) return false;
			const color = get.color(player.getCards("h")[0]);
			return player.getCards("h").every((card) => {
				return get.color(card) === color;
			});
		},
		async cost(event, trigger, player) {
			const maxLimit = player.countCards("h");
			event.result = await player.chooseTarget(get.prompt(event.skill), `选择至多${get.cnNumber(maxLimit)}名角色并亮出牌堆底等量的牌，令这些角色依次选择并获得其中一张。`, [1, maxLimit]).set("ai", (target) => {
				const player = get.player();
				return get.attitude(player, target) * (player === target && player.needsToDiscard(1) ? .4 : 1);
			}).forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			const cards = get.bottomCards(targets.length);
			await game.cardsGotoOrdering(cards);
			const videoId = lib.status.videoId++;
			game.addVideo("cardDialog", null, [
				"待归",
				get.cardsInfo(cards),
				videoId
			]);
			game.broadcastAll(function(cards, videoId) {
				const dialog = ui.create.dialog("待归", cards, true);
				_status.dieClose.push(dialog);
				dialog.videoId = videoId;
			}, cards, videoId);
			await game.delay();
			const chooseableCards = cards.slice();
			for (const current of targets) {
				if (!current.isIn() || !chooseableCards.length) continue;
				const result = await current.chooseButton(true).set("dialog", videoId).set("closeDialog", false).set("dialogdisplay", true).set("cardFilter", chooseableCards.slice()).set("filterButton", (button) => {
					return get.event().cardFilter.includes(button.link);
				}).set("ai", (button) => {
					return get.value(button.link, _status.event.player);
				}).forResult();
				if (!result?.links?.length) continue;
				const [card] = result.links;
				if (card) {
					current.gain(card, "gain2");
					chooseableCards.remove(card);
				}
				const capt = `${get.translation(current)}选择了${get.translation(card)}`;
				game.broadcastAll(function(card, id, name, capt) {
					const dialog = get.idDialog(id);
					if (dialog) {
						dialog.content.firstChild.innerHTML = capt;
						for (let i = 0; i < dialog.buttons.length; i++) if (dialog.buttons[i].link == card) {
							game.createButtonCardsetion(name, dialog.buttons[i]);
							break;
						}
						game.addVideo("dialogCapt", null, [dialog.videoId, dialog.content.firstChild.innerHTML]);
					}
				}, card, videoId, current.getName(true), capt);
			}
			if (chooseableCards.length) await game.cardsDiscard(chooseableCards);
			game.broadcastAll(function(id) {
				const dialog = get.idDialog(id);
				if (dialog) {
					dialog.close();
					_status.dieClose.remove(dialog);
				}
			}, videoId);
			game.addVideo("cardDialog", null, videoId);
		}
	},
	twcairu: {
		audio: 2,
		enable: ["chooseToUse", "chooseToRespond"],
		filter(event, player) {
			return [
				"huogong",
				"tiesuo",
				"wuzhong"
			].some((name) => {
				if (player.getStorage("twcairu_used").filter((namex) => namex == name).length > 1) return false;
				return event.filterCard({ name }, player, event);
			});
		},
		chooseButton: {
			dialog(event, player) {
				const list = [
					"huogong",
					"tiesuo",
					"wuzhong"
				].filter((name) => {
					if (player.getStorage("twcairu_used").filter((namex) => namex == name).length > 1) return false;
					return event.filterCard({ name }, player, event);
				}).map((name) => [
					get.translation(get.type(name)),
					"",
					name
				]);
				return ui.create.dialog("才濡", [list, "vcard"]);
			},
			check(button) {
				return get.player().getUseValue({ name: button.link[2] });
			},
			backup(links, player) {
				return {
					audio: "twcairu",
					filterCard(card, player) {
						const color = get.color(card, player);
						return !ui.selected.cards.length || get.color(ui.selected.cards[0]) != color;
					},
					selectCard: 2,
					complexCard: true,
					popname: true,
					check(card) {
						return 5 - get.value(card);
					},
					position: "hes",
					viewAs: { name: links[0][2] },
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("twcairu");
						if (!player.storage.twcairu_used) {
							player.storage.twcairu_used = [];
							player.when({ global: "phaseAfter" }).step(async () => {
								delete player.storage.twcairu_used;
							});
						}
						player.storage.twcairu_used.push(event.result.card.name);
					}
				};
			},
			prompt(links, player) {
				return "将两张颜色不同的牌当【" + get.translation(links[0][2]) + "】使用";
			}
		},
		subSkill: { backup: {} },
		ai: {
			order(item, player) {
				if (!player || _status.event.type != "phase") return .001;
				let max = 0, names = [
					"huogong",
					"tiesuo",
					"wuzhong"
				].filter((name) => {
					if (player.getStorage("twcairu_used").includes(name)) return false;
					return player.hasValueTarget(name, true, true);
				});
				if (!names.length) return 0;
				names = names.map((namex) => ({ name: namex }));
				names.forEach((card) => {
					if (player.getUseValue(card) > 0) {
						let temp = get.order(card);
						if (temp > max) max = temp;
					}
				});
				if (max > 0) max += .3;
				return max;
			},
			result: { player: 1 }
		}
	},
	xunde: {
		audio: 2,
		trigger: { global: "damageEnd" },
		filter(event, player) {
			return event.player.isIn() && get.distance(player, event.player) <= 1;
		},
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) > 0 && (!event.source || get.attitude(player, event.source) < 0);
		},
		async content(event, trigger, player) {
			if ((await player.judge().set("callback", async (event) => {
				if (event.judgeResult.number <= 5) return;
				const target = event.getParent(2)._trigger.player;
				const card = event.card;
				if (get.position(card, true) === "o") await target.gain({
					cards: [card],
					animate: "gain2"
				});
			}).forResult()).number < 7) {
				const source = trigger.source;
				if (source && source.isIn() && source.hasCards("h")) {
					player.line(source);
					await source.chooseToDiscard({
						position: "h",
						forced: true
					});
				}
			}
		}
	},
	chenjie: {
		audio: 2,
		trigger: { global: "judge" },
		filter(event, player) {
			var suit = get.suit(event.player.judging[0], event.player);
			return player.countCards("hes", function(card) {
				if (_status.connectMode && get.position(card) != "e") return true;
				return get.suit(card) == suit;
			}) > 0;
		},
		popup: false,
		preHidden: true,
		async cost(event, trigger, player) {
			const suit = get.suit(trigger.player.judging[0], trigger.player);
			event.result = await player.chooseCard(`${get.translation(trigger.player)}的${trigger.judgestr || ""}判定为${get.translation(trigger.player.judging[0])}，${get.prompt(event.skill)}`, "hes", (card) => {
				const { player, suit } = get.event();
				if (get.suit(card) != suit) return false;
				const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
				if (mod2 != "unchanged") return mod2;
				const mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
				if (mod != "unchanged") return mod;
				return true;
			}).set("ai", (card) => {
				const trigger = get.event().getTrigger();
				const { player, judging } = get.event();
				const result = trigger.judge(card) - trigger.judge(judging);
				const attitude = get.attitude(player, trigger.player);
				if (attitude == 0 || result == 0) return .1;
				if (attitude > 0) return result + .01;
				else return .01 - result;
			}).set("judging", trigger.player.judging[0]).set("suit", suit).setHiddenSkill(event.skill).forResult();
		},
		async content(event, trigger, player) {
			const next = player.respond(event.cards, event.name, "highlight", "noOrdering");
			await next;
			const { cards } = next;
			if (cards?.length) {
				if (trigger.player.judging[0].clone) {
					trigger.player.judging[0].clone.classList.remove("thrownhighlight");
					game.broadcast(function(card) {
						if (card.clone) card.clone.classList.remove("thrownhighlight");
					}, trigger.player.judging[0]);
					game.addVideo("deletenode", player, get.cardsInfo([trigger.player.judging[0].clone]));
				}
				await game.cardsDiscard(trigger.player.judging[0]);
				trigger.player.judging[0] = cards[0];
				trigger.orderingCards.addArray(cards);
				game.log(trigger.player, "的判定牌改为", cards);
				await player.draw(2);
			}
		},
		ai: {
			rejudge: true,
			tag: { rejudge: .1 }
		}
	},
	twduwang: {
		audio: 2,
		dutySkill: true,
		derivation: ["twxiayong", "twylyanshix"],
		global: "twduwang_global",
		group: [
			"twduwang_effect",
			"twduwang_achieve",
			"twduwang_fail"
		],
		onremove: ["twduwang", "twduwang_fail"],
		subSkill: {
			effect: {
				audio: "twduwang1.mp3",
				trigger: { player: "phaseUseBegin" },
				filter(event, player) {
					return game.hasPlayer((target) => {
						return target != player && target.hasCard((card) => {
							if (get.position(card) == "h") return true;
							return target.canUse(get.autoViewAs({ name: "juedou" }, [card]), player, false);
						}, "he");
					});
				},
				async cost(event, trigger, player) {
					let result = await player.chooseTarget([1, 3], (_, player, target) => {
						return target != player && target.hasCard((card) => {
							if (get.position(card) == "h") return true;
							return target.canUse(get.autoViewAs({ name: "juedou" }, [card]), player, false);
						}, "he");
					}).set("prompt", get.prompt(event.skill)).set("ai", (target) => {
						const player = get.event().player;
						const num = game.countPlayer((current) => {
							return current != player && current.hasCard((card) => {
								if (get.position(card) == "h") return true;
								return current.canUse(get.autoViewAs({ name: "juedou" }, [card]), player, false);
							}, "he") && get.effect(current, { name: "guohe_copy2" }, current, player) + get.effect(player, { name: "juedou" }, current, player) > 0;
						});
						return (Math.min(num, 3) + 1) * get.effect(player, { name: "draw" }, player, player) + get.effect(target, { name: "guohe_copy2" }, target, player) + get.effect(player, { name: "juedou" }, target, player);
					}).set("prompt2", "选择至多三名其他角色并摸选择角色数+1的牌，然后这些角色须将一张牌当作【决斗】对你使用").forResult();
					if (result.bool) result.targets.sortBySeat();
					event.result = result;
				},
				async content(event, trigger, player) {
					const targets = event.targets;
					await player.draw(targets.length + 1);
					await game.delayx();
					for (const target of targets) {
						if (!target.hasCard((card) => {
							return target.canUse(get.autoViewAs({ name: "juedou" }, [card]), player, false);
						}, "he")) continue;
						await target.chooseToUse().set("forced", true).set("openskilldialog", "独往：将一张牌当作【决斗】对" + get.translation(player) + "使用").set("norestore", true).set("_backupevent", "twduwang_backup").set("targetRequired", true).set("complexTarget", true).set("complexSelect", true).set("custom", {
							add: {},
							replace: { window() {} }
						}).backup("twduwang_backup").set("filterTarget", function(card, player, target) {
							if (target != _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) return false;
							return lib.filter.targetEnabled.apply(this, arguments);
						}).set("sourcex", player).set("addCount", false);
						await game.delayx();
					}
				}
			},
			backup: {
				viewAs: { name: "juedou" },
				position: "he",
				filterCard(card, player) {
					const cardx = get.autoViewAs({ name: "juedou" }, [card]);
					return lib.filter.targetEnabledx(cardx, player, get.event().sourcex);
				},
				check(card) {
					if (get.name(card) == "sha") return 5 - get.value(card);
					return 8 - get.value(card);
				},
				log: false
			},
			achieve: {
				audio: "twduwang2.mp3",
				trigger: { player: "phaseZhunbeiBegin" },
				filter(event, player) {
					if (player.storage.twduwang_fail) return false;
					const history = player.actionHistory;
					if (history.length < 2) return false;
					for (let i = history.length - 2; i >= 0; i--) if (history[i].isMe && !history[i].isSkipped) {
						let num = history[i].useCard.filter((evt) => {
							return evt.card.name == "juedou";
						}).length, targets = game.players.slice().concat(game.dead.slice());
						for (const target of targets) {
							const historyx = target.actionHistory[target.actionHistory.length - (player.actionHistory.length - i)];
							if (!historyx) continue;
							num += historyx.useCard.filter((evt) => {
								return evt.card.name == "juedou" && evt.targets && evt.targets.includes(player);
							}).length;
						}
						return num >= (targets.length < 4 ? 3 : 4);
					}
					return false;
				},
				forced: true,
				skillAnimation: true,
				animationColor: "metal",
				async content(event, trigger, player) {
					player.awakenSkill("twduwang");
					game.log(player, "完成使命");
					if (player.awakenedSkills.includes("twduwang")) {
						player.restoreSkill("twduwang");
						game.log(player, "重置了技能", "#g【独往】");
					}
					if (!player.storage.twduwang_fail) {
						player.storage.twduwang_fail = true;
						game.log(player, "修改了技能", "#g【独往】");
					}
					let result, bool1 = player.hasSkill("twxiayong", null, false, false), bool2 = !player.awakenedSkills.includes("twylyanshi") && player.storage.twduwang_ylyanshi;
					if (bool1 && bool2) result = { index: 2 };
					else if (bool1) result = { index: 1 };
					else if (bool2) result = { index: 0 };
					else result = await player.chooseControl().set("choiceList", ["获得〖狭勇〗", "重置〖延势〗并为其添加历战效果"]).set("prompt", "独往：请选择一项").set("ai", () => {
						const player = get.event().player;
						return game.countPlayer((current) => {
							return current != player && current.hasCard((card) => {
								if (get.position(card) == "h") return true;
								return current.canUse(get.autoViewAs({ name: "juedou" }, [card]), player, false);
							}, "he") && get.effect(current, { name: "guohe_copy2" }, current, player) / 2.5 + get.effect(player, { name: "juedou" }, current, player) > 0;
						}) >= 2 ? 0 : 1;
					}).forResult();
					if (result.index == 0) await player.addSkills("twxiayong");
					if (result.index == 1) {
						player.popup("twylyanshi");
						if (player.awakenedSkills.includes("twylyanshi")) {
							player.restoreSkill("twylyanshi");
							game.log(player, "重置了技能", "#g【延势】");
						}
						if (!player.storage.twduwang_ylyanshi) {
							player.storage.twduwang_ylyanshi = true;
							game.log(player, "修改了技能", "#g【延势】");
						}
					}
				}
			},
			fail: {
				audio: "twduwang3.mp3",
				trigger: { player: "die" },
				forceDie: true,
				filter(event, player) {
					return !player.storage.twduwang_fail;
				},
				forced: true,
				async content(event, trigger, player) {
					player.awakenSkill("twduwang");
					game.log(player, "使命失败");
				}
			},
			global: {
				mod: { cardSavable(card, player, target) {
					if (card.name == "tao" && target != player && target.hasSkill("twduwang") && !target.storage.twduwang_fail) return false;
				} },
				audio: "twduwang3.mp3",
				trigger: { player: "dying" },
				filter(event, player) {
					return player.hasSkill("twduwang") && !player.storage.twduwang_fail;
				},
				forced: true,
				async content(event, trigger, player) {}
			}
		}
	},
	twylyanshi: {
		audio: 2,
		enable: ["chooseToUse", "chooseToRespond"],
		filter(event, player) {
			return ["juedou", "binglinchengxiax"].concat(get.zhinangs()).some((name) => {
				const info = { name };
				return get.info(info) && player.hasCard((card) => {
					return get.name(card) == "sha" && event.filterCard({
						name,
						cards: [card]
					}, player, event);
				}, "hs");
			});
		},
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		onremove: ["twylyanshi", "twduwang_ylyanshi"],
		chooseButton: {
			dialog(event, player) {
				const list = ["juedou", "binglinchengxiax"].concat(get.zhinangs()).filter((name) => {
					const info = { name };
					return get.info(info) && player.hasCard((card) => {
						return get.name(card) == "sha" && event.filterCard({
							name,
							cards: [card]
						}, player, event);
					}, "hs");
				}).map((name) => [
					get.translation(get.type(name)),
					"",
					name
				]);
				return ui.create.dialog("延势", [list, "vcard"]);
			},
			check(button) {
				return get.event().player.getUseValue({ name: button.link[2] });
			},
			backup(links, player) {
				return {
					audio: "twylyanshi",
					filterCard(card, player) {
						return get.name(card) == "sha";
					},
					popname: true,
					check(card) {
						return 5 - get.value(card);
					},
					position: "hs",
					viewAs: { name: links[0][2] },
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("twylyanshi");
						player.awakenSkill("twylyanshi");
						if (player.storage.twduwang_ylyanshi) player.when({ global: "phaseEnd" }).step(async () => {
							if (player.awakenedSkills.includes("twylyanshi")) {
								player.popup("历战");
								player.restoreSkill("twylyanshi");
								game.log(player, "触发了", "#g【延势】", "的", "#y历战", "效果");
							}
						});
					}
				};
			},
			prompt(links, player) {
				return "将一张【杀】当作【" + get.translation(links[0][2]) + "】使用";
			}
		},
		subSkill: { backup: {} },
		hiddenCard(player, name) {
			if (player.awakenedSkills.includes("twylyanshi") || !player.countCards("hs", (card) => _status.connectMode || get.name(card) == "sha")) return false;
			return ["juedou", "binglinchengxiax"].concat(get.zhinangs()).includes(name);
		},
		ai: {
			order(item, player) {
				if (!player || _status.event.type != "phase") return .001;
				let max = 0, names = ["juedou", "binglinchengxiax"].concat(get.zhinangs()).filter((name) => {
					const info = { name };
					return get.info(info) && player.hasCard((card) => {
						return get.name(card) == "sha" && player.hasValueTarget(get.autoViewAs(info, [card]), true, true);
					}, "hs");
				});
				if (!names.length) return 0;
				names = names.map((namex) => {
					return { name: namex };
				});
				names.forEach((card) => {
					if (player.getUseValue(card) > 0) {
						let temp = get.order(card);
						if (temp > max) max = temp;
					}
				});
				if (max > 0) max += .3;
				return max;
			},
			result: { player: 1 }
		}
	},
	twjuexing: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer((target) => get.info("twjuexing").filterTarget(null, player, target));
		},
		filterTarget(_, player, target) {
			const card = new lib.element.VCard({
				name: "juedou",
				isCard: true
			});
			return target != player && player.canUse(card, target);
		},
		usable: 1,
		onremove: "twjuexing_lizhan",
		async content(event, trigger, player) {
			player.when({ global: "phaseEnd" }).step(async () => {
				player.popup("历战");
				player.addSkill("twjuexing_lizhan");
				player.addMark("twjuexing_lizhan", 1, false);
				game.log(player, "触发了", "#g【绝行】", "的", "#y历战", "效果");
			});
			const target = event.target;
			const card = new lib.element.VCard({
				name: "juedou",
				isCard: true
			});
			player.addTempSkill("twjuexing_effect");
			player.when({ global: "useCardAfter" }).filter((evtx) => evtx.getParent() == event).step(async (event, trigger, player) => {
				let list = [];
				const targets = [player].concat(trigger.targets);
				for (const i of targets) if (i.isIn() && i.hasCard((card) => card.hasGaintag("twjuexing"), "h")) list.push([i, i.getCards("h", (card) => card.hasGaintag("twjuexing"))]);
				if (list.length) await game.loseAsync({ lose_list: list }).setContent("discardMultiple");
				let listx = [];
				for (const i of targets) if (i.isIn() && i.getExpansions("twjuexing_buff").length) listx.push([i, i.getExpansions("twjuexing_buff")]);
				if (listx.length) await game.loseAsync({
					gain_list: listx,
					animate: "draw"
				}).setContent("gaincardMultiple");
				targets.forEach((current) => {
					current.removeSkill("twjuexing_buff");
				});
				await game.delay();
			});
			await player.useCard(card, target, false);
		},
		ai: {
			order: 1,
			result: { target(player, target) {
				return get.sgn(get.attitude(player, target)) * get.effect(target, { name: "juedou" }, player, player) * ((player.getHp() + 1) / (target.getHp() + 1));
			} }
		},
		subSkill: {
			effect: {
				trigger: { global: "useCardToBegin" },
				forced: true,
				popup: false,
				charlotte: true,
				filter(event, player) {
					return event.getParent(2).name === "twjuexing";
				},
				async content(event, trigger, player) {
					const target = trigger.target;
					player.addSkill("twjuexing_buff");
					target.addSkill("twjuexing_buff");
					let list = [];
					for (const i of [player, target]) if (i.isIn() && i.countCards("h")) list.push([i, i.getCards("h")]);
					if (list.length) await game.loseAsync({
						lose_list: list,
						log: true,
						animate: "giveAuto",
						gaintag: ["twjuexing_buff"]
					}).setContent("addToExpansionMultiple");
					if (player.getHp() > 0) await player.draw(player.getHp(), target.getHp() > 0 ? "nodelay" : "").set("gaintag", ["twjuexing"]);
					if (target.getHp() > 0) await target.draw(target.getHp()).set("gaintag", ["twjuexing"]);
					await game.delay();
				}
			},
			lizhan: {
				charlotte: true,
				onremove: true,
				marktext: "战",
				intro: { content: "因【绝行】摸牌时，摸牌数+#" },
				trigger: { player: "drawBegin" },
				filter(event, player) {
					if (!player.hasMark("twjuexing_lizhan")) return false;
					return (event.gaintag || []).includes("twjuexing");
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.popup("历战");
					game.log(player, "触发了", "#g【绝行】", "的", "#y历战", "效果");
					trigger.num += player.countMark("twjuexing_lizhan");
				}
			},
			buff: {
				charlotte: true,
				onremove(player, skill) {
					const cards = player.getExpansions(skill);
					if (cards.length) player.gain(cards, "gain2");
				},
				intro: {
					markcount: "expansion",
					mark(dialog, _, player) {
						var cards = player.getExpansions("twjuexing_buff");
						if (player.isUnderControl(true)) dialog.addAuto(cards);
						else return "共有" + get.cnNumber(cards.length) + "张牌";
					}
				}
			}
		}
	},
	twxiayong: {
		audio: 2,
		audioname: ["tw_yanliang"],
		trigger: { global: "damageBegin1" },
		filter(event, player) {
			if (event.getParent().type != "card" || event.card.name != "juedou" || !event.player.isIn()) return false;
			const evt = event.getParent();
			if (evt && evt.targets && (event.player != player || player.countCards("h") > 0)) return evt.player === player || evt.targets.includes(player);
			return false;
		},
		logTarget: "player",
		logAudio(event, player) {
			return "twxiayong" + (lib.skill.twxiayong.audioname.includes(player.name) ? "_" + player.name : "") + (event.player === player ? 1 : 2) + ".mp3";
		},
		locked: true,
		forced: true,
		async content(event, trigger, player) {
			if (trigger.player === player) {
				const cards = player.getCards("h", (card) => {
					return lib.filter.cardDiscardable(card, player, "twxiayong");
				});
				if (cards.length > 0) player.discard(cards.randomGet());
			} else trigger.num++;
		}
	},
	twqiaosi: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return get.info("twqiaosi").getCards(player).length;
		},
		check(event, player) {
			const cards = get.info("twqiaosi").getCards(player);
			if (cards.reduce((sum, card) => sum + get.value(card), 0)) return false;
			if (cards.length >= player.getHp() || cards.some((card) => get.name(card, player) == "tao" || get.name(card, player) == "jiu")) return true;
			return player.getHp() > 2 && cards.length > 1;
		},
		prompt2(event, player) {
			const cards = get.info("twqiaosi").getCards(player);
			let str = "获得" + get.translation(cards);
			if (cards.length < player.getHp()) str += "，然后你失去1点体力";
			return str;
		},
		async content(event, trigger, player) {
			const cards = get.info("twqiaosi").getCards(player);
			await player.gain(cards, "gain2");
			if (cards.length < player.getHp()) await player.loseHp();
		},
		getCards(player) {
			let cards = [], targets = game.players.slice().concat(game.dead.slice());
			for (const target of targets) {
				if (target == player) continue;
				const history = target.getHistory("lose", (evt) => evt.position == ui.discardPile);
				if (history.length) for (const evt of history) cards.addArray(evt.cards2.filterInD("d"));
			}
			const historyx = game.getGlobalHistory("cardMove", (evt) => {
				if (evt.name != "cardsDiscard") return false;
				const evtx = evt.getParent();
				if (evtx.name != "orderingDiscard") return false;
				const evt2 = evtx.relatedEvent || evtx.getParent();
				const current = evt2.player;
				if (evt2.name == "phaseJudge" || current == player) return false;
				return current.hasHistory("lose", (evtx3) => {
					const evtx4 = evtx3.relatedEvent || evtx3.getParent();
					if (evt2 != evtx4) return false;
					return evtx3.getl(current).cards2.length > 0;
				});
			});
			if (historyx.length) for (const evtx of historyx) cards.addArray(evtx.cards.filterInD("d"));
			return cards;
		}
	},
	twbaizu: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.isDamaged() && player.countCards("h") && game.hasPlayer((target) => {
				return target != player && target.countCards("h");
			}) && player.getHp() + player.countMark("twbaizu_lizhan");
		},
		locked: true,
		async cost(event, trigger, player) {
			const sum = player.getHp() + player.countMark("twbaizu_lizhan"), filterTarget = (_, player, target) => {
				return target != player && target.countCards("h");
			};
			let targets = game.filterPlayer((target) => filterTarget(null, player, target));
			if (targets.length > sum) targets = (await player.chooseTarget("请选择【败族】的目标", "令你和这些角色同时弃置一张手牌，然后你对与你弃置牌类别相同的其他角色各造成1点伤害", filterTarget, sum, true).set("ai", (target) => {
				const player = get.event().player;
				return get.effect(target, { name: "guohe_copy2" }, target, player) + get.damageEffect(target, player, player);
			}).forResult()).targets;
			event.result = {
				bool: true,
				targets
			};
		},
		async content(event, trigger, player) {
			const targets = event.targets.slice().sortBySeat();
			player.line(targets);
			let list = [player].concat(targets).filter((target) => target.countDiscardableCards(target, "h"));
			if (list.length) {
				let discards = [];
				const result = await player.chooseCardOL(list, "败族：请弃置一张手牌", (card, player) => {
					return lib.filter.cardDiscardable(card, player);
				}, true).set("ai", get.unuseful).forResult();
				if (result) {
					for (let i = 0; i < result.length; i++) discards.push([list[i], result[i].cards]);
					await game.loseAsync({ lose_list: discards }).setContent("discardMultiple");
					list = list.filter((i) => get.type2(result[0].cards[0]) == get.type2(result[list.indexOf(i)].cards[0]));
					if (list.length) for (const i of list) {
						if (i === player) continue;
						player.line(i);
						await i.damage();
					}
				}
			}
			player.when({ global: "phaseEnd" }).step(async () => {
				player.popup("历战");
				player.addMark("twbaizu_lizhan", 1, false);
				game.log(player, "触发了", "#g【败族】", "的", "#y历战", "效果");
			});
		},
		subSkill: { lizhan: {
			charlotte: true,
			onremove: true,
			marktext: "战",
			intro: { content: "【败族】目标选择数+#" }
		} }
	},
	twhuajing: {
		audio: 2,
		getSkills(player) {
			return player.getCards("e", (card) => get.subtype(card) == "equip1").reduce((list, card) => {
				const info = get.info(card);
				if (info && info.skills) return list.addArray(info.skills);
				return list;
			}, []);
		},
		trigger: {
			global: "phaseBefore",
			player: "enterGame"
		},
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const skills = lib.skill.twhuajing.derivation;
			for (const eff of skills) {
				player.addMark(eff, 1);
				player.unmarkSkill(eff);
			}
			player.markSkill("twhuajing");
		},
		global: "twhuajing_global",
		group: "twhuajing_use",
		derivation: [
			"twhuajing_jian",
			"twhuajing_dao",
			"twhuajing_fu",
			"twhuajing_qiang",
			"twhuajing_ji",
			"twhuajing_gong"
		],
		marktext: "武",
		intro: {
			markcount(storage, player) {
				return lib.skill.twhuajing.derivation.filter((skill) => player.hasMark(skill)).length;
			},
			content(storage, player) {
				const skills = lib.skill.twhuajing.derivation.filter((skill) => player.hasMark(skill));
				if (!skills.length) return "功力已消耗殆尽";
				let str = "当前武功：";
				for (const eff of skills) {
					str += "<br><li>";
					str += lib.translate[eff];
					str += "：";
					str += lib.translate[eff + "_info"];
				}
				return str;
			}
		},
		subSkill: {
			global: { mod: { attackRange(player, num) {
				const skills = lib.skill.twhuajing.derivation.filter((skill) => player.hasMark(skill) || player.hasSkill(skill));
				if (skills.length) return num + skills.length * game.countPlayer((target) => target.hasSkill("twhuajing"));
			} } },
			use: {
				audio: "twhuajing",
				enable: "phaseUse",
				filter(event, player) {
					return lib.skill.twhuajing.derivation.some((skill) => player.hasMark(skill));
				},
				filterCard: true,
				selectCard: [1, 4],
				position: "h",
				complexCard: true,
				discard: false,
				lose: false,
				delay: false,
				check(card) {
					const player = get.event().player, skills = lib.skill.twhuajing.derivation.filter((skill) => player.hasMark(skill));
					if (ui.selected.cards.some((cardx) => get.suit(cardx, player) == get.suit(card, player))) return 0;
					return skills.length - ui.selected.cards.length;
				},
				usable: 1,
				prompt: "展示至多四张手牌，然后根据这些牌含有的花色数于本回合获得等量你拥有的“武”标记的效果",
				async content(event, trigger, player) {
					await player.showCards(event.cards, get.translation(player) + "发动了【化境】");
					const skills = lib.skill.twhuajing.derivation.filter((skill) => player.hasMark(skill));
					const gainSkills = skills.randomGets(Math.min(skills.length, event.cards.reduce((list, cardx) => list.add(get.suit(cardx, player)), []).length));
					for (const eff of gainSkills) player.popup(eff);
					player.addTempSkill(gainSkills);
					player.addTempSkill("twhuajing_blocker");
					player.getHistory("custom").push({ twhuajing_skills: gainSkills });
				},
				ai: {
					order: 12,
					result: { player(player) {
						return player.countCards("hs", (card) => {
							return get.name(card) == "sha" && player.hasValueTarget(card, false, true);
						});
					} }
				}
			},
			jian: {
				charlotte: true,
				mark: true,
				marktext: "剑",
				intro: {
					name: "化境·剑",
					name2: "剑",
					markcount: () => 0,
					content: () => lib.translate.twhuajing_jian_info
				},
				nopop: true,
				trigger: { player: "useCardToPlayered" },
				filter(event, player) {
					return event.card.name == "sha" && event.target.countCards("he");
				},
				forced: true,
				logTarget: "target",
				async content(event, trigger, player) {
					trigger.target.randomDiscard(2, player);
				}
			},
			dao: {
				charlotte: true,
				mark: true,
				marktext: "刀",
				intro: {
					name: "化境·刀",
					name2: "刀",
					markcount: () => 0,
					content: () => lib.translate.twhuajing_dao_info
				},
				nopop: true,
				inherit: "guding_skill",
				equipSkill: false
			},
			fu: {
				charlotte: true,
				mark: true,
				marktext: "斧",
				intro: {
					name: "化境·斧",
					name2: "斧",
					markcount: () => 0,
					content: () => lib.translate.twhuajing_fu_info
				},
				nopop: true,
				trigger: { player: "shaMiss" },
				forced: true,
				logTarget: "target",
				async content(event, trigger, player) {
					trigger.target.damage();
				},
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						if (!arg || !arg.card || arg.card.name != "sha" || !arg.baseDamage || arg.baseDamage <= 1) return false;
						return true;
					}
				}
			},
			qiang: {
				charlotte: true,
				mark: true,
				marktext: "枪",
				intro: {
					name: "化境·枪",
					name2: "枪",
					markcount: () => 0,
					content: () => lib.translate.twhuajing_qiang_info
				},
				nopop: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return event.card.name == "sha" && get.color(event.card) == "black";
				},
				forced: true,
				async content(event, trigger, player) {
					const card = get.cardPile((card) => card.name == "shan");
					if (card) player.gain(card, "gain2");
				}
			},
			ji: {
				charlotte: true,
				mark: true,
				marktext: "戟",
				intro: {
					name: "化境·戟",
					name2: "戟",
					markcount: () => 0,
					content: () => lib.translate.twhuajing_ji_info
				},
				nopop: true,
				trigger: { source: "damageBegin3" },
				filter(event, player) {
					return event.card && event.card.name == "sha";
				},
				forced: true,
				async content(event, trigger, player) {
					player.draw(trigger.num);
				}
			},
			gong: {
				charlotte: true,
				mark: true,
				marktext: "弓",
				intro: {
					name: "化境·弓",
					name2: "弓",
					markcount: () => 0,
					content: () => lib.translate.twhuajing_gong_info
				},
				nopop: true,
				trigger: { source: "damageSource" },
				filter(event, player) {
					return event.card && event.card.name == "sha" && event.player.countDiscardableCards(player, "e");
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					trigger.player.randomDiscard("e", player);
				}
			},
			blocker: {
				charlotte: true,
				init(player, skill) {
					player.disableSkill(skill, lib.skill.twhuajing.getSkills(player));
				},
				onremove(player, skill) {
					player.enableSkill(skill);
				},
				mod: { attackRange(player, num) {
					return num - player.getEquipRange();
				} },
				trigger: {
					player: "loseAfter",
					global: [
						"equipAfter",
						"addJudgeAfter",
						"gainAfter",
						"loseAsyncAfter",
						"addToExpansionAfter",
						"phaseBefore"
					]
				},
				filter(event, player) {
					if (event.name == "phase") return true;
					if (event.name == "equip" && event.player == player && get.subtype(event.card) == "equip1") return true;
					const evt = event.getl(player);
					return evt && evt.player == player && evt.es && evt.es.some((card) => get.subtype(card) == "equip1");
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					player.enableSkill("twhuajing_blocker");
					player.disableSkill("twhuajing_blocker", lib.skill.twhuajing.getSkills(player));
				},
				ai: { unequip_equip1: true }
			}
		}
	},
	twtianshou: {
		audio: 2,
		trigger: { player: "phaseEnd" },
		filter(event, player) {
			return player.getHistory("sourceDamage", (evt) => {
				return evt.card && evt.card.name == "sha";
			}).length && player.getHistory("custom", (evt) => {
				return evt.twhuajing_skills;
			}).reduce((list, evt) => list.addArray(evt.twhuajing_skills), []).some((skill) => player.hasMark(skill));
		},
		forced: true,
		async content(event, trigger, player) {
			const { bool, targets } = await player.chooseTarget(lib.filter.notMe, true).set("prompt", "天授：令一名其他角色获得1枚“武”并获得此标记的效果").set("ai", (target) => {
				const player = get.event().player, att = get.attitude(player, target);
				const card = new lib.element.VCard({
					name: "sha",
					isCard: true
				});
				if (att > 0) return game.countPlayer((aim) => {
					return target.canUse(card, target) && get.effect(aim, card, target, player) > 0 && get.effect(aim, card, target, target) > 0;
				}) + 10;
				if (att == 0) return 1.5 + Math.random();
				return .1 + Math.random();
			}).forResult();
			if (bool) {
				const target = targets[0];
				const skills = player.getHistory("custom", (evt) => {
					return evt.twhuajing_skills;
				}).reduce((list, evt) => list.addArray(evt.twhuajing_skills), []).filter((skill) => player.hasMark(skill));
				let choiceList = skills.map((i) => {
					return "<div class=\"skill\">【" + get.translation(lib.translate[i + "_ab"] || get.translation(i).slice(0, 2)) + "】</div><div>" + get.skillInfoTranslation(i, player, false) + "</div>";
				});
				const { control } = await player.chooseControl(skills).set("prompt", "选择令" + get.translation(target) + "获得的“武”").set("choiceList", choiceList).set("displayIndex", false).set("ai", () => get.event().controls.randomGet()).forResult();
				if (control) {
					player.removeMark(control, 1);
					player.markSkill("twhuajing");
					player.popup(control, "metal");
					target.addTempSkill(control, { player: "phaseAfter" });
					target.addTempSkill("twhuajing_blocker", { player: "phaseAfter" });
					target.getHistory("custom").push({ twhuajing_skills: [control] });
					await player.draw(2);
				}
			}
		},
		ai: { combo: "twhuajing" }
	},
	twdengjian: {
		audio: 2,
		trigger: { global: "phaseDiscardEnd" },
		filter(event, player) {
			return event.player != player && lib.skill.twdengjian.getCards(player, event.player).length;
		},
		getCards(player, target) {
			let cards = target.getHistory("useCard", (evt) => {
				return evt.cards && evt.cards.filterInD("d").some((card) => get.name(card, false) == "sha") && target.getHistory("sourceDamage", (evtx) => {
					return evtx.card && evtx.card == evt.card;
				}).length;
			}).reduce((list, evt) => list.addArray(evt.cards.filterInD("d").filter((card) => get.name(card, false) == "sha")), []);
			if (cards.length) {
				const history = player.actionHistory;
				for (let i = history.length - 1; i >= 0; i--) {
					for (let evt of history[i].gain) if (evt.getParent().name == "twdengjian") {
						const card = evt.cards[0];
						cards = cards.filter((cardx) => get.color(cardx) != get.color(card));
						if (!cards.length) break;
					}
					if (history[i].isRound) break;
				}
			}
			return cards;
		},
		frequent: true,
		async content(event, trigger, player) {
			const cards = lib.skill.twdengjian.getCards(player, trigger.player);
			await player.gain(cards.randomGet(), "gain2").gaintag.add("twdengjianx");
		},
		group: "twdengjian_buff",
		subSkill: { buff: {
			mod: { aiOrder(player, card, num) {
				if (get.itemtype(card) == "card" && card.hasGaintag("twdengjianx")) return num + .1;
			} },
			audio: "twdengjian",
			trigger: { player: "useCard1" },
			filter(event, player) {
				return event.cards && event.cards.length == 1 && player.getHistory("lose", (evt) => {
					if ((evt.relatedEvent || evt.getParent()) != event) return false;
					for (var i in evt.gaintag_map) if (evt.gaintag_map[i].includes("twdengjianx")) return true;
					return false;
				}).length && event.addCount !== false;
			},
			forced: true,
			locked: false,
			async content(event, trigger, player) {
				trigger.addCount = false;
				if (player.stat[player.stat.length - 1].card.sha > 0) player.stat[player.stat.length - 1].card.sha--;
				game.log(trigger.card, "不计入次数限制");
			}
		} }
	},
	twdengjianx: {},
	twxinshou: {
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			if (event.card.name != "sha") return false;
			const goon = !player.getHistory("useCard", (evt) => {
				return evt != event && evt.card.name == "sha" && get.color(evt.card) == get.color(event.card);
			}).length && player.isPhaseUsing();
			if (!player.hasSkill("twxinshou_0")) return goon;
			if (!player.hasSkill("twxinshou_1")) return goon && game.hasPlayer((target) => target != player);
			return game.hasPlayer((target) => {
				if (target == player) return false;
				return !target.hasSkill("twdengjian", null, null, false);
			}) && player.hasSkill("twdengjian", null, null, false);
		},
		direct: true,
		async content(event, trigger, player) {
			if (player.hasSkill("twxinshou_0") && player.hasSkill("twxinshou_1")) {
				const { bool, targets } = await player.chooseTarget((card, player, target) => {
					return target != player && !target.hasSkill("twdengjian", null, null, false);
				}).set("ai", (target) => {
					const player = get.event().player;
					if (get.attitude(player, target) > 0) {
						if (target.isTurnedOver()) return 0;
						const card = new lib.element.VCard({
							name: "sha",
							isCard: true
						});
						if (game.hasPlayer((aim) => {
							return target.canUse(card, target) && get.effect(aim, card, target, player) > 0 && get.effect(aim, card, target, target) > 0;
						})) return target.countCards("h") - 3;
						return 0;
					}
					return 0;
				}).set("prompt", get.prompt("twxinshou")).set("prompt2", "令【登剑】失效并令一名其他角色获得【登剑】，你的下个回合开始时，其失去【登剑】，若其这期间使用【杀】造成过伤害，则你结束【登剑】的失效状态").forResult();
				if (bool) {
					const target = targets[0];
					player.logSkill("twxinshou", target);
					player.tempBanSkill("twdengjian", "forever");
					target.addAdditionalSkills("twxinshou_" + player.playerid, "twdengjian");
					player.popup("登剑");
					target.popup("登剑");
					game.log(player, "将", "#g【登剑】", "传授给了", target);
					const evtx = event;
					player.when("phaseBegin").step(async (event, trigger, player) => {
						await target.removeAdditionalSkills("twxinshou_" + player.playerid);
						const history = game.getAllGlobalHistory("everything");
						for (let i = history.length - 1; i >= 0; i--) {
							const evt = history[i];
							if (evt.name == "damage" && evt.card && evt.source && evt.card.name == "sha" && evt.source == target) {
								player.popup("洗具");
								delete player.storage[`temp_ban_twdengjian`];
								game.log(player, "结束了", "#g【登剑】", "的失效状态");
								return;
							}
							if (evt == evtx) break;
						}
						player.popup("杯具");
						player.chat("剑法废掉了...");
					});
				}
			} else {
				let choice = [], choiceList = ["摸一张牌", "交给一名其他角色一张牌"];
				if (!player.hasSkill("twxinshou_0")) choice.push("摸牌");
				else choiceList[0] = "<span style=\"opacity:0.5\">" + choiceList[0] + "</span>";
				if (!player.hasSkill("twxinshou_1") && game.hasPlayer((target) => target != player)) choice.push("给牌");
				else choiceList[1] = "<span style=\"opacity:0.5\">" + choiceList[1] + "</span>";
				const { control } = await player.chooseControl(choice, "cancel2").set("prompt", get.prompt("twxinshou")).set("choiceList", choiceList).set("ai", () => {
					if (get.event().controls.includes("摸牌")) return "摸牌";
					const player = get.event().player;
					return game.hasPlayer((target) => {
						if (target == player) return false;
						if (player.countCards("he", (card) => card.name == "du") && get.attitude(player, target) <= 0) return true;
						if (player.countCards("he", (card) => get.value(card, player) < 0 && get.attitude(player, target) * get.value(card, target) > 0)) return true;
						return get.attitude(player, target) > 0;
					}) && get.event().controls.includes("给牌") ? "给牌" : "cancel2";
				}).forResult();
				if (control == "cancel2") return;
				player.logSkill("twxinshou");
				if (control == "摸牌") {
					player.addTempSkill("twxinshou_0");
					await player.draw();
				}
				if (control == "给牌") {
					player.addTempSkill("twxinshou_1");
					const { bool, targets } = await player.chooseTarget("交给一名其他角色一张牌", lib.filter.notMe, true).set("ai", (target) => {
						const player = get.event().player, att = get.attitude(player, target);
						if (player.countCards("he", (card) => card.name == "du")) return -att;
						let cards = player.getCards("he", (card) => get.value(card, player) < 0);
						if (cards.length) {
							cards.sort((a, b) => get.value(a, player) - get.value(b, player));
							return get.value(cards[0], target) * att;
						}
						return att;
					}).forResult();
					if (bool) {
						const target = targets[0];
						player.line(target);
						await player.chooseToGive(target, "he", true);
					}
				}
			}
		},
		derivation: "twdengjian",
		subSkill: {
			0: { charlotte: true },
			1: { charlotte: true }
		}
	},
	twjieqiu: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer((target) => lib.skill.twjieqiu.filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return target != player && !target.hasDisabledSlot();
		},
		usable: 1,
		async content(event, trigger, player) {
			const target = event.target, num = target.countCards("e");
			let disables = [];
			for (let i = 1; i <= 5; i++) for (let j = 0; j < target.countEnabledSlot(i); j++) disables.push(i);
			target.disableEquip(disables);
			if (num) await target.draw(num);
			target.addSkill("twjieqiu_buff");
			target.markAuto("twjieqiu_buff", [player]);
			target.when("enableEquipEnd").filter((e, p) => !p.hasDisabledSlot()).step(async () => target.removeSkill("twjieqiu_buff"));
		},
		ai: {
			order: 7,
			result: { target(player, target) {
				return -target.countCards("e") - (get.attitude(player, target) < 0 ? 1 : 0);
			} }
		},
		frequent: true,
		subSkill: {
			used: { charlotte: true },
			buff: {
				charlotte: true,
				onremove: true,
				trigger: { player: "phaseDiscardEnd" },
				filter(event, player) {
					return player.hasDisabledSlot() && event.cards && event.cards.length;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const num = trigger.cards.length;
					let list = [], map = {};
					for (let i = 1; i < 6; i++) {
						map[get.translation("equip" + i)] = "equip" + i;
						if (player.hasDisabledSlot(i)) for (let j = 0; j < player.countDisabledSlot(i); j++) list.push("equip" + i);
					}
					let result;
					const transList = list.map((i) => get.translation(i));
					if (transList.length <= num) result = {
						bool: true,
						links: transList
					};
					else result = await player.chooseButton(["劫囚：请选择你要恢复的装备栏", [transList, "tdnodes"]], Math.min(transList.length, num), true).set("map", map).set("ai", (button) => [
						"equip5",
						"equip4",
						"equip1",
						"equip3",
						"equip2"
					].indexOf(get.event().map[button.link]) + 2).forResult();
					if (result.bool) await player.enableEquip(result.links.slice().map((i) => map[i]));
				},
				group: ["twjieqiu_end"]
			},
			end: {
				charlotte: true,
				trigger: { player: "phaseEnd" },
				filter(event, player) {
					return player.hasDisabledSlot() && player.getStorage("twjieqiu_buff").some((target) => {
						return target.isIn() && !target.hasSkill("twjieqiu_used");
					});
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const targets = player.getStorage("twjieqiu_buff").filter((target) => {
						return target.isIn() && !target.hasSkill("twjieqiu_used");
					}).sortBySeat();
					for (const target of targets) if ((await target.chooseBool("劫囚：是否执行一个额外回合？").set("frequentSkill", "twjieqiu").forResult()).bool) {
						target.popup("劫囚");
						target.addTempSkill("twjieqiu_used", "roundStart");
						target.insertPhase();
					}
				}
			}
		}
	},
	twenchou: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer((current) => lib.skill.twenchou.filterTarget(null, player, current));
		},
		position: "he",
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") && target.hasDisabledSlot();
		},
		usable: 1,
		async content(event, trigger, player) {
			const target = event.target;
			await player.gainPlayerCard(target, "h", true, "visible");
			let list = [], map = {};
			for (let i = 1; i < 6; i++) {
				map[get.translation("equip" + i)] = "equip" + i;
				if (target.hasDisabledSlot(i)) list.push("equip" + i);
			}
			let result;
			const transList = list.map((i) => get.translation(i));
			if (transList.length == 1) result = {
				bool: true,
				links: transList
			};
			else result = await player.chooseButton(["恩仇：请选择" + get.translation(target) + "要恢复的装备栏", [transList, "tdnodes"]], true).set("map", map).set("ai", (button) => 1 / ([
				"equip5",
				"equip4",
				"equip1",
				"equip3",
				"equip2"
			].indexOf(get.event().map[button.link]) + 2)).forResult();
			if (result.bool) await target.enableEquip(result.links.slice().map((i) => map[i]));
		},
		ai: {
			order: 9,
			result: { target: -1 },
			combo: "twjieqiu"
		}
	},
	twzhongyi: {
		mod: { targetInRange(card) {
			if (card.name == "sha") return true;
		} },
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			if (event.card.name != "sha") return false;
			return player.getHistory("sourceDamage", (evt) => evt.card && evt.card == event.card).length;
		},
		forced: true,
		async content(event, trigger, player) {
			const num = game.countPlayer2((target) => {
				return target.hasHistory("damage", (evt) => {
					return evt.card && evt.card == trigger.card;
				});
			});
			const num2 = 1 + player.getAllHistory("custom", (evt) => evt.twzhongyi).length;
			let choice = ["摸牌"], choiceList = ["摸" + get.cnNumber(num) + "张牌"];
			if (player.isDamaged()) {
				choice.addArray(["回血", "背水！"]);
				choiceList.addArray(["回复" + num + "点体力", "失去" + num2 + "点体力，依次执行以上所有项"]);
			}
			const { control } = await player.chooseControl(choice).set("prompt", "忠义：请选择一项").set("choiceList", choiceList).set("ai", () => {
				const player = get.event().player;
				const num = get.event().num, num2 = get.event().num2;
				if (player.isHealthy()) return "摸牌";
				return player.hp + player.countCards("hs", (card) => player.canSaveCard(card, player)) - num2 > 0 && num > num2 ? "背水！" : "回血";
			}).set("num", num).set("num2", num2).forResult();
			if (control != "cancel2") {
				if (control != "回血") await player.draw(num);
				if (control != "摸牌") await player.recover(num);
				if (control == "背水！") {
					await player.loseHp(num2);
					player.getHistory("custom").push({ twzhongyi: true });
				}
			}
		}
	},
	twchue: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			return event.card.name == "sha" && event.isFirstTarget && event.targets.length == 1 && game.hasPlayer((target) => !event.targets.includes(target) && player.canUse(event.card, target));
		},
		prompt2: "失去1点体力，额外指定至多等同于你体力值的目标",
		check(event, player) {
			return player.hp + player.countCards("hs", (card) => player.canSaveCard(card, player)) - 1 > 0;
		},
		async content(event, trigger, player) {
			await player.loseHp();
			trigger.targets.slice();
			const num = player.getHp();
			if (!num) return;
			const { bool, targets } = await player.chooseTarget("额外指定至多" + get.cnNumber(num) + "名目标", [1, num], (card, player, target) => {
				const trigger = _status.event.getTrigger();
				return !trigger.targets.includes(target) && player.canUse(trigger.card, target);
			}).set("ai", (target) => {
				const player = get.event().player, trigger = _status.event.getTrigger();
				return get.effect(target, trigger.card, player, player);
			}).forResult();
			if (!bool) return;
			player.line(targets);
			trigger.targets.addArray(targets);
		},
		group: ["twchue_gain", "twchue_effect"],
		marktext: "勇",
		intro: {
			name: "勇",
			content: "mark"
		},
		subSkill: {
			gain: {
				audio: "twchue",
				trigger: { player: ["damageEnd", "loseHpEnd"] },
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					await player.draw();
					player.addMark("twchue", 1);
				}
			},
			effect: {
				audio: "twchue",
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					const card = new lib.element.VCard({
						name: "sha",
						isCard: true
					});
					return player.hasUseTarget(card) && player.countMark("twchue") >= player.getHp();
				},
				check(event, player) {
					return player.hasValueTarget(new lib.element.VCard({
						name: "sha",
						isCard: true
					}));
				},
				prompt2(event, player) {
					const num = player.getHp();
					return "失去" + num + "个“勇”标记，视为使用一张造成的伤害+1且可以额外指定" + num + "个目标的【杀】";
				},
				async content(event, trigger, player) {
					const num = player.getHp();
					player.removeMark("twchue", num);
					const card = new lib.element.VCard({
						name: "sha",
						isCard: true
					});
					player.when("useCard2", false).filter((evt) => evt.getParent(2) == event).assign({ firstDo: true }).step(async (event, trigger, player) => {
						trigger.baseDamage++;
						if (!game.hasPlayer((target) => {
							return !trigger.targets.includes(target) && player.canUse(trigger.card, target);
						})) return;
						const result = await player.chooseTarget("额外指定至多" + get.cnNumber(num) + "名目标", [1, num], (card, player, target) => {
							const trigger = _status.event.getTrigger();
							return !trigger.targets.includes(target) && player.canUse(trigger.card, target);
						}).set("ai", (target) => {
							const player = get.event().player, trigger = _status.event.getTrigger();
							return get.effect(target, trigger.card, player, player);
						}).forResult();
						if (result.bool) {
							const targets = result.targets;
							player.line(targets);
							trigger.targets.addArray(targets);
						}
					}).finish();
					player.chooseUseTarget("视为使用造成的伤害+1且可以额外指定" + num + "个目标的【杀】", card, false, true);
				}
			}
		}
	},
	twdanlie: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer((target) => player.canCompare(target));
		},
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		usable: 1,
		selectTarget: [1, 3],
		multitarget: true,
		multiline: true,
		group: "twdanlie_add",
		async content(event, trigger, player) {
			const { targets } = event;
			const result = await player.chooseToCompare(targets).setContent("chooseToCompareMeanwhile").forResult();
			if (result.winner && result.winner === player) {
				player.line(targets);
				for (const target of targets) await target.damage();
			} else await player.loseHp();
		},
		ai: {
			order: 10,
			result: { target(player, target) {
				if (get.attitude(player, target) >= 0) return 0;
				if (player.getHp() > 2) return -get.damageEffect(target, player, player) - 10 / target.countCards("h");
				const hs = player.getCards("h").sort((a, b) => b.number - a.number);
				const ts = target.getCards("h").sort((a, b) => b.number - a.number);
				if (!hs.length || !ts.length) return 0;
				if (Math.min(13, hs[0].number + player.getDamagedHp()) > ts[0].number) return -get.damageEffect(target, player, player);
				return 0;
			} }
		},
		subSkill: { add: {
			audio: "twdanlie",
			trigger: {
				player: "compare",
				target: "compare"
			},
			filter(event, player) {
				if (!player.isDamaged()) return false;
				if (player !== event.target && event.iwhile) return false;
				return true;
			},
			forced: true,
			locked: false,
			async content(event, trigger, player) {
				const num = player.getDamagedHp();
				if (player === trigger.player) {
					trigger.num1 += num;
					if (trigger.num1 > 13) trigger.num1 = 13;
				} else {
					trigger.num2 += num;
					if (trigger.num2 > 13) trigger.num2 = 13;
				}
				game.log(player, "的拼点牌点数+", num);
			}
		} }
	},
	twhuzhong: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			return event.card.name === "sha" && !game.hasNature(event.card, "linked") && event.targets.length === 1 && player.isPhaseUsing() && (game.hasPlayer((target) => !event.targets.includes(target) && player.canUse(event.card, target)) || event.target.hasCards("h"));
		},
		async cost(event, trigger, player) {
			const target = trigger.target;
			const list = ["cancel2"];
			const choiceList = ["令此【杀】可以额外指定一个目标", `弃置${get.translation(target)}一张手牌，若此【杀】造成伤害，则你本阶段可以额外使用一张【杀】`];
			if (target.hasCards("h")) list.unshift("其弃置");
			else choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			if (game.hasPlayer((targetx) => !trigger.targets.includes(targetx) && player.canUse(trigger.card, targetx))) list.unshift("多指");
			else choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			const goon = (!target.mayHaveShan(player, "use") || player.hasSkillTag("directHit_ai", true, {
				target,
				card: trigger.card
			}, true)) && get.attitude(player, target) < 0 && !player.hasSkillTag("jueqing", false, target);
			const controlResult = await player.chooseControl({
				controls: list,
				choiceList,
				prompt: "护众：是否摸一张牌并执行其中一项？",
				ai: () => {
					if (list.includes("其弃置") && goon) return "其弃置";
					if (list.includes("多指") && game.hasPlayer((targetx) => !trigger.targets.includes(targetx) && player.canUse(trigger.card, targetx) && get.effect(targetx, trigger.card, player, player) > 0)) return "你弃置";
					return "cancel2";
				}
			}).setHiddenSkill(event.skill).forResult();
			event.result = {
				bool: controlResult.control !== "cancel2",
				targets: [target],
				cost_data: controlResult.control
			};
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.draw();
			if (event.cost_data === "其弃置") {
				await player.discardPlayerCard({
					target,
					position: "h",
					forced: true
				});
				player.when("useCardAfter").filter((evt) => evt === trigger.getParent()).step(async (event, trigger, player) => {
					if (player.getHistory("sourceDamage", (evt) => evt.card === trigger.card).length) {
						player.addTempSkill("twhuzhong_sha", "phaseUseAfter");
						player.addMark("twhuzhong_sha", 1, false);
					}
				});
				return;
			}
			const targetResult = await player.chooseTarget({
				prompt: `请选择${get.translation(trigger.card)}的额外目标`,
				filterTarget: (card, player, target) => {
					const trigger = _status.event.getTrigger();
					return !trigger.targets.includes(target) && player.canUse(trigger.card, target);
				},
				ai: (target) => {
					const player = _status.event.player;
					const trigger = _status.event.getTrigger();
					return get.effect(target, trigger.card, player, player);
				}
			}).forResult();
			if (targetResult.bool) {
				player.line(targetResult.targets);
				trigger.getParent().targets.addArray(targetResult.targets);
				game.log(targetResult.targets, "成为了", trigger.card, "的额外目标");
			}
		},
		subSkill: { sha: {
			charlotte: true,
			onremove: true,
			mod: { cardUsable(card, player, num) {
				if (card.name === "sha") return num + player.countMark("twhuzhong_sha");
			} }
		} }
	},
	twfenwang: {
		audio: 2,
		trigger: {
			source: "damageBegin2",
			player: "damageBegin4"
		},
		filter(event, player, name) {
			if (name === "damageBegin2") {
				if (event.hasNature() || event.player === player) return false;
				return player.countCards("h") >= event.player.countCards("h");
			}
			return event.hasNature();
		},
		forced: true,
		logAudio(event, player, name) {
			return name === "damageBegin2" ? "twfenwang2.mp3" : "twfenwang1.mp3";
		},
		async content(event, trigger, player) {
			if (event.triggername === "damageBegin2") {
				player.line(trigger.player);
				trigger.num++;
				return;
			}
			if (!(await player.chooseToDiscard({
				position: "h",
				prompt: "弃置一张手牌，或令此伤害+1",
				ai: (card) => 8 - get.value(card)
			}).forResult()).bool) trigger.num++;
		}
	},
	twchengxi: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer((target) => lib.skill.twchengxi.filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			if (player.getStorage("twchengxi_used").includes(target) || target == player) return false;
			return player.canCompare(target, true);
		},
		async content(event, trigger, player) {
			const { target } = event;
			if (!player.storage.twchengxi_used) player.when("phaseUseAfter").step(async () => delete player.storage.twchengxi_used);
			player.markAuto("twchengxi_used", [target]);
			await player.draw();
			if (player.canCompare(target)) {
				const result = await player.chooseToCompare(target).forResult();
				if (!result) return;
				if (result.bool) player.addSkill("twchengxi_effect");
				else {
					const card = {
						name: "sha",
						isCard: true
					};
					if (target.canUse(card, player, false)) await target.useCard(card, player, false);
					player.addSkill("twchengxi_add");
					player.markAuto("twchengxi_add", [target]);
				}
			}
		},
		ai: {
			order: 8,
			result: { target(player, target) {
				if (player.hasSkill("twchengxi_effect")) return 0;
				var hs = player.getCards("h").sort((a, b) => b.number - a.number);
				var ts = target.getCards("h").sort((a, b) => b.number - a.number);
				if (!hs.length || !ts.length) return 0;
				if (hs[0].number > ts[0].number) return -3;
				if (!target.canUse({
					name: "sha",
					isCard: true
				}, player, false)) return -1;
				return 0;
			} }
		},
		subSkill: {
			add: {
				popup: false,
				charlotte: true,
				onremove: true,
				trigger: { player: "useCard2" },
				filter(event, player) {
					if (!["basic", "trick"].includes(get.type(event.card))) return false;
					if (!Array.isArray(event.targets)) return false;
					return game.hasPlayer((target) => {
						if (!player.getStorage("twchengxi_add").includes(target)) return false;
						return !event.targets.includes(target) && lib.filter.targetEnabled2(event.card, player, target);
					});
				},
				async cost(event, trigger, player) {
					const targets = game.filterPlayer((target) => {
						if (!player.getStorage("twchengxi_add").includes(target)) return false;
						return !trigger.targets.includes(target) && lib.filter.targetEnabled2(trigger.card, player, target);
					});
					if (targets.length == 1) {
						const target = targets[0];
						const { bool } = await player.chooseBool(get.prompt(event.skill, target), "令" + get.translation(target) + "也成为" + get.translation(trigger.card) + "的目标").forResult();
						event.result = {
							bool,
							targets
						};
					} else event.result = await player.chooseTarget(get.prompt(event.skill), "令任意名【承袭】的目标角色也成为" + get.translation(trigger.card) + "的目标", (card, player, target) => {
						const trigger = get.event().getTrigger();
						if (!player.getStorage("twchengxi_add").includes(target)) return false;
						return !trigger.targets.includes(target) && lib.filter.targetEnabled2(trigger.card, player, target);
					}, [1, player.getStorage("twchengxi_add").length]).set("ai", (target) => {
						const player = get.player(), trigger = get.event().getTrigger();
						return get.effect(target, trigger.card, player, player);
					}).forResult();
				},
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					player.line(event.targets);
					trigger.targets.addArray(event.targets);
					game.log(event.targets, "成为了", trigger.card, "的额外目标");
				},
				intro: { content: "你使用的下一张基本牌和普通锦囊牌可以额外指定 $ 为目标" }
			},
			effect: {
				charlotte: true,
				trigger: { player: "useCard1" },
				filter(event, player) {
					return get.type(event.card) == "basic" || get.type(event.card) == "trick";
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					trigger.effectCount++;
				},
				mark: true,
				marktext: "袭",
				intro: { content: "使用的下一张基本牌或普通锦囊牌额外结算一次" }
			}
		}
	},
	twshenyi: {
		audio: 2,
		trigger: { global: "damageEnd" },
		filter(event, player) {
			if (!event.player.isIn()) return false;
			if (event.player.getHistory("damage").indexOf(event) != 0) return false;
			return event.player == player || player.inRange(event.player);
		},
		usable: 1,
		async cost(event, trigger, player) {
			const { player: target } = trigger;
			const list = get.inpileVCardList((info) => {
				return [
					"basic",
					"trick",
					"delay"
				].includes(info[0]) && !player.getStorage(event.skill).includes(info[2]);
			});
			const dialog = [`###${get.prompt(event.skill, target)}###<div class="text center">从牌堆中将一张牌作为“侠义”置于武将牌上${player != target && player.countCards("h") ? "，然后将任意张手牌交给其" : ""}</div>`, [list, "vcard"]];
			const { bool, links } = await player.chooseButton(dialog).set("ai", (button) => {
				_status.event.getTrigger();
				get.player();
				const name = button.link[2];
				if (!get.cardPile2((card) => card.name == name)) return 0;
				const value = get.value({ name });
				if ([
					"tao",
					"jiu",
					"caochuan",
					"wuxie"
				].includes(name) && get.event().getRand() > .4) return value * 2;
				return value;
			}).forResult();
			event.result = {
				bool,
				cost_data: links,
				targets: [target]
			};
		},
		async content(event, trigger, player) {
			const { cost_data: links, targets: [target], name: skillName } = event;
			const name = links[0][2], nature = links[0][3];
			const cardx = {
				name,
				nature
			};
			player.popup(cardx);
			player.markAuto(skillName, [name]);
			game.log(player, "声明了", `#y${get.translation(cardx)}`);
			const card = get.cardPile2((card) => get.name(card, false) == name && get.nature(card, false) == nature);
			if (card) {
				const next = player.addToExpansion([card], "gain2");
				next.gaintag.add(skillName);
				await next;
			} else {
				const card = get.cardPile2((card) => get.type2(card) == get.type2(name));
				if (card) {
					const next = player.addToExpansion([card], "gain2");
					next.gaintag.add(skillName);
					await next;
				} else player.chat("无牌可得？！");
			}
			if (target != player && player.countCards("h")) {
				game.delayex();
				const skill = `${skillName}_${player.playerid}`;
				game.addTempTag(skill, `义·${get.translation(player.name)}`);
				player.addSkill(skillName + "_draw");
				const next = player.chooseToGive(target, `伸义：是否将任意张手牌交给${get.translation(target)}？`, [1, player.countCards("h")], "allowChooseAll").set("ai", (card) => {
					if (!_status.event.goon) return 0;
					return 7 - get.value(card);
				}).set("goon", get.attitude(player, target) > 0);
				next.gaintag.add(skill);
				await next;
			}
		},
		marktext: "义",
		intro: {
			name: "侠义",
			content: "expansion",
			markcount: "expansion"
		},
		onremove(player, skill) {
			delete player.storage[skill];
		},
		subSkill: { draw: {
			charlotte: true,
			audio: "twshenyi",
			trigger: { global: [
				"loseAfter",
				"equipAfter",
				"addJudgeAfter",
				"gainAfter",
				"loseAsyncAfter",
				"addToExpansionAfter"
			] },
			filter(event, player, name, target) {
				return target?.isIn();
			},
			forced: true,
			getIndex(event, player) {
				return game.filterPlayer((target) => {
					const evt = event.getl(target);
					if (!evt?.hs?.length) return false;
					return Object.values(evt.gaintag_map).flat().includes(`twshenyi_${player.playerid}`);
				}).sortBySeat();
			},
			logTarget: (event, player, triggername, target) => target,
			async content(event, trigger, player) {
				const evt = trigger.getl(event.targets[0]);
				const num = Object.values(evt.gaintag_map).flat().reduce((numx, tag) => numx + (tag.includes(`twshenyi_${player.playerid}`) ? 1 : 0), 0);
				if (num) await player.draw(num);
			}
		} }
	},
	twxinghan: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.getExpansions("twshenyi").length > game.countPlayer();
		},
		check(event, player) {
			if (player.hp >= 3 || player.countCards("h") >= 4 && player.getExpansions("twshenyi").every((card) => !player.hasValueTarget(card) || !get.tag(card, "damage") || !lib.skill.xunshi.isXunshi(card))) return false;
			return player.getExpansions("twshenyi").some((card) => player.hasValueTarget(card));
		},
		direct: true,
		async content(event, trigger, player) {
			if (!(await player.chooseBool({ choice: lib.skill.twxinghan.check(null, player) }).set("createDialog", [
				get.prompt("twxinghan"),
				`<div class="text center">按顺序使用以下“侠义”牌。但是回合结束时你须弃置所有手牌并失去X点体力（X为你的体力值-1且X至少为1）</div>`,
				player.getExpansions("twshenyi").filter((card) => player.hasUseTarget(card)).reverse(),
				"hidden"
			]).forResult()).bool) return;
			while (true) {
				const cards = player.getExpansions("twshenyi").filter((card) => player.hasUseTarget(card)).reverse();
				if (!cards.length) break;
				await player.chooseUseTarget({
					forced: true,
					card: cards[0],
					addCount: false
				});
			}
			player.when("phaseEnd").step(async () => {
				if (player.hasCards("h")) await player.chooseToDiscard(player.countCards("h"), true);
				const num = Math.max(1, player.getHp() - 1);
				await player.loseHp(num);
			});
		},
		group: "twxinghan_init",
		subSkill: {
			init: {
				audio: "twxinghan",
				trigger: {
					player: [
						"loseEnd",
						"dying",
						"phaseBefore",
						"phaseAfter",
						"dyingAfter",
						"die"
					],
					global: [
						"equipEnd",
						"addJudgeEnd",
						"gainEnd",
						"loseAsyncEnd",
						"addToExpansionEnd"
					]
				},
				filter(event, player) {
					return (player.getExpansions("twshenyi").length && event.name !== "die" && (_status.currentPhase !== player || player.isDying())) ^ player.hasSkill("twxinghan_in");
				},
				forced: true,
				firstDo: true,
				silent: true,
				forceDie: true,
				async content(event, trigger, player) {
					if (player.getExpansions("twshenyi").length && trigger.name !== "die" && (_status.currentPhase !== player || player.isDying())) {
						const cardsx = player.getExpansions("twshenyi").map((card) => {
							const cardx = ui.create.card();
							cardx.init(get.cardInfo(card));
							cardx._cardid = card.cardid;
							return cardx;
						});
						player.directgains(cardsx, null, "twxinghan_tag");
						player.addSkill("twxinghan_in");
					} else player.removeSkill("twxinghan_in");
				}
			},
			in: {
				charlotte: true,
				audio: "twxinghan",
				trigger: { player: "addToExpansionEnd" },
				filter(event, player) {
					return event.gaintag.includes("twshenyi");
				},
				forced: true,
				locked: false,
				silent: true,
				async content(event, trigger, player) {
					const cards2 = player.getCards("s", (card) => card.hasGaintag("twxinghan_tag"));
					if (player.isOnline2()) player.send((cards, player) => {
						cards.forEach((i) => i.delete());
						if (player === game.me) ui.updatehl();
					}, cards2, player);
					cards2.forEach((i) => i.delete());
					if (player === game.me) ui.updatehl();
					const cardsx = player.getExpansions("twshenyi").map((card) => {
						const cardx = ui.create.card();
						cardx.init(get.cardInfo(card));
						cardx._cardid = card.cardid;
						return cardx;
					});
					player.directgains(cardsx, null, "twxinghan_tag");
				},
				onremove(player) {
					const cards2 = player.getCards("s", (card) => card.hasGaintag("twxinghan_tag"));
					if (player.isOnline2()) player.send((cards, player) => {
						cards.forEach((i) => i.delete());
						if (player === game.me) ui.updatehl();
					}, cards2, player);
					cards2.forEach((i) => i.delete());
					if (player === game.me) ui.updatehl();
				},
				group: "twxinghan_use"
			},
			use: {
				charlotte: true,
				trigger: { player: ["useCardBefore", "respondBefore"] },
				filter(event, player) {
					const cards = player.getCards("s", (card) => card.hasGaintag("twxinghan_tag") && card._cardid);
					return event.cards && event.cards.some((card) => {
						return cards.includes(card);
					});
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					const cards = player.getExpansions("twshenyi");
					const cards2 = [];
					for (const card of trigger.cards) {
						const cardx = cards.find((cardx) => cardx.cardid === card._cardid);
						if (cardx) cards2.push(cardx);
					}
					const cards3 = trigger.cards.slice();
					trigger.cards = cards2;
					trigger.card.cards = cards2;
					if (player.isOnline2()) player.send((cards, player) => {
						cards.forEach((i) => i.delete());
						if (player === game.me) ui.updatehl();
					}, cards3, player);
					cards3.forEach((i) => i.delete());
					if (player === game.me) ui.updatehl();
				}
			}
		},
		ai: { combo: "twshenyi" }
	},
	twquanqian: {
		audio: 2,
		trigger: { global: "phaseDrawEnd" },
		sunbenSkill: true,
		filter(event, player) {
			return event.player != player && game.hasPlayer((current) => current.countCards("h") > 0);
		},
		check(event, player) {
			if (get.attitude(player, event.player) > 0) return true;
			return !player.isMaxHandcard();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.addSkill("twquanqian_sunben");
			const max = game.findPlayer((current) => current.isMaxHandcard());
			if (max) {
				const num = Math.min(5, max.countCards("h") - player.countCards("h"));
				if (num > 0) await player.draw(num);
			}
			if (!player.countCards("he")) {
				player.addMark("twquanqian_sunben", 1, false);
				return;
			}
			const target = trigger.player;
			const result = await player.chooseToGive("he", target, [1, 1e400], "allowChooseAll", `是否交给${get.translation(target)}任意张牌？`).set("complexCard", true).set("ai", (card) => {
				if (get.event().att <= 0) return 0;
				if (ui.selected.cards.every((cardx) => get.type2(cardx) != get.type2(card))) return 9 - get.value(card);
				return 2 - get.value(card);
			}).set("att", get.attitude(player, trigger.player)).forResult();
			if (!result?.bool || !result.cards?.length) {
				player.addMark("twquanqian_sunben", 1, false);
				return;
			}
			const types = result.cards.map((card) => get.type2(card)).toUniqued();
			if (types.length) await player.draw(types.length);
			const suits = result.cards.map((card) => get.suit(card)).toUniqued();
			if (suits.length) {
				target.addTempSkill("twquanqian_effect");
				target.addMark("twquanqian_effect", suits.length, false);
			}
			player.addMark("twquanqian_sunben", result.cards.length, false);
		},
		subSkill: {
			sunben: {
				charlotte: true,
				init(player, skill) {
					player.clearMark(skill, false);
				},
				onremove: true,
				intro: { content: "还需#次有角色成为非延时伤害牌的目标且未受到该牌伤害" },
				trigger: { global: "useCardAfter" },
				getIndex(event) {
					return event.targets;
				},
				filter(event, player, name, target) {
					if (!event.targets?.length) return false;
					if (!get.is.damageCard(event.card)) return false;
					return !target?.hasHistory("damage", (evt) => evt.card == event.card);
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					player.removeMark(event.name, 1, false);
					if (!player.countMark(event.name)) {
						player.removeSkill(event.name);
						if (player.hasSkill("twquanqian", null, null, false) && !player.hasSkill("twquanqian")) {
							player.popup("劝迁");
							player.restoreSkill("twquanqian");
							game.log(player, "恢复了技能", "#g【劝迁】");
						}
					}
				}
			},
			effect: {
				charlotte: true,
				onremove: true,
				intro: { content: "出杀次数+#" },
				mod: { cardUsable(card, player, num) {
					if (card.name == "sha") return num + player.countMark("twquanqian_effect");
				} }
			}
		}
	},
	twrouke: {
		audio: 2,
		trigger: { target: "useCardToTarget" },
		filter(event, player) {
			if (event.player == player) return false;
			if (!get.is.damageCard(event.card)) return false;
			return event.player.hasHistory("sourceDamage");
		},
		logTarget: "player",
		check(event, player) {
			const getD = (current) => get.effect(current, { name: "draw" }, player, player);
			let eff = getD(player) + getD(event.player);
			return event.targets.reduce((sum, target) => {
				return sum - get.effect(target, event.card, event.player, player);
			}, eff) >= 0;
		},
		async content(event, trigger, player) {
			const evt = trigger.getParent();
			evt.excluded.addArray(evt.targets);
			await game.asyncDraw([player, trigger.player]);
			let num = 0;
			trigger.player.getRoundHistory("gain", (evt) => {
				if (evt.getParent(2).name != event.name) return false;
				if (evt.cards?.length) num += evt.cards.length;
			});
			if (num > player.hp) {
				player.tempBanSkill(event.name, { global: "roundStart" });
				trigger.player.addTempSkill("fengyin", { global: "roundStart" });
			}
		}
	},
	old_twquanqian: {
		audio: "twquanqian",
		sunbenSkill: true,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCards("h") && game.countPlayer() > 1;
		},
		filterCard(card, player) {
			return !ui.selected.cards.some((cardx) => get.suit(cardx, player) === get.suit(card, player));
		},
		selectCard: [1, 4],
		check(card) {
			return 1 / (get.value(card) || .5);
		},
		position: "h",
		complexCard: true,
		discard: false,
		lose: false,
		delay: false,
		filterTarget: lib.filter.notMe,
		usable: 1,
		async content(event, trigger, player) {
			const { name, cards, target } = event;
			player.removeSkill("old_twquanqian_sunben");
			player.awakenSkill(name);
			player.addSkill("old_twquanqian_sunben");
			await player.give(cards, target);
			if (cards.length < 2) return;
			const card = get.cardPile2((card) => get.type(card) === "equip");
			if (card) await player.gain({
				cards: [card],
				animate: "gain2"
			});
			let result;
			if (player.countCards("h") >= target.countCards("h")) {
				if (target.countCards("h")) result = { index: 1 };
				else return;
			} else {
				const str = get.translation(target);
				result = await player.chooseControl({
					choiceList: [`将手牌数摸至与${str}相同`, `观看${str}的手牌并获得其一种花色的所有手牌`],
					ai: () => {
						const { player, target } = get.event();
						if (target.countCards("h") - player.countCards("h") > target.countCards("h") / 4 || get.attitude(player, target) > 0) return 0;
						return 1;
					}
				}).set("target", target).forResult();
			}
			if (result?.index === 0) {
				await player.drawTo(target.countCards("h"));
				return;
			}
			const list = [];
			const dialog = [`劝迁：获得${get.translation(target)}一种花色的所有牌`];
			for (const suit of lib.suit.concat("none")) if (target.countCards("h", { suit })) {
				dialog.push(`<div class="text center">${get.translation(`${suit}2`)}牌</div>`);
				dialog.push(target.getCards("h", { suit }));
				list.push(suit);
			}
			if (!list.length) return;
			const result2 = await player.chooseControl({
				controls: list,
				dialog,
				ai: () => _status.event.control
			}).set("control", (() => {
				const getv = (cards) => cards.map((i) => get.value(i)).reduce((p, c) => p + c, 0);
				return list.sort((a, b) => {
					return getv(target.getCards("h", { suit: b })) - getv(target.getCards("h", { suit: a }));
				})[0];
			})()).forResult();
			if (result2?.control) await player.gain({
				cards: target.getCards("h", { suit: result2.control }),
				source: target,
				animate: "give"
			});
		},
		ai: {
			order: 7,
			result: { target(player, target) {
				return target.countCards("h");
			} }
		},
		subSkill: { sunben: {
			charlotte: true,
			init(player, skill) {
				player.setStorage(skill, 0);
			},
			onremove: true,
			mark: true,
			intro: {
				markcount(num) {
					return (num || 0).toString();
				},
				content: "弃牌进度：#/6"
			},
			trigger: {
				player: "loseAfter",
				global: "loseAsyncAfter"
			},
			filter(event, player) {
				if (event.type !== "discard") return false;
				return event.getl(player)?.hs?.length > 0;
			},
			forced: true,
			popup: false,
			firstDo: true,
			async content(event, trigger, player) {
				player.addMark("old_twquanqian_sunben", trigger.getl(player).hs.length, false);
				if (player.countMark("old_twquanqian_sunben") >= 6) {
					player.removeSkill("old_twquanqian_sunben");
					if (player.hasSkill("old_twquanqian", null, null, false) && !player.hasSkill("old_twquanqian")) {
						player.popup("劝迁");
						player.restoreSkill("old_twquanqian");
						game.log(player, "恢复了技能", "#g【劝迁】");
					}
				}
			}
		} }
	},
	old_twrouke: {
		audio: "twrouke",
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter"
		},
		filter(event, player) {
			var evt = event.getParent("phaseDraw");
			if (evt && evt.player == player) return false;
			return event.getg(player).length > 1;
		},
		forced: true,
		async content(event, trigger, player) {
			player.draw();
		}
	},
	twlijian: {
		getCards(event) {
			const cards = [];
			game.countPlayer2((current) => {
				current.checkHistory("lose", (evt) => {
					if (evt.position === ui.discardPile && evt.getParent("phaseDiscard") === event) cards.addArray(evt.cards);
				});
			});
			game.checkGlobalHistory("cardMove", (evt) => {
				if (evt.name === "cardsDiscard" && evt.getParent("phaseDiscard") === event) cards.addArray(evt.cards);
			});
			return cards.filterInD("d");
		},
		audio: 2,
		sunbenSkill: true,
		trigger: { global: "phaseDiscardEnd" },
		filter(event, player) {
			if (event.player !== player && event.player.isIn()) return lib.skill.twlijian.getCards(event).length;
			return false;
		},
		prompt2: () => "选择任意张本阶段进入弃牌堆的牌令其获得，然后你获得剩余的牌，若其获得的牌数大于你，则你可以对其造成1点伤害",
		logTarget: "player",
		async content(event, trigger, player) {
			player.removeSkill("twlijian_sunben");
			player.awakenSkill(event.name);
			player.addSkill("twlijian_sunben");
			const cards = lib.skill.twlijian.getCards(trigger);
			const target = trigger.player;
			const result = await player.chooseToMove({
				prompt: `力谏：请分配${get.translation(target)}和你获得的牌`,
				forced: true,
				allowChooseAll: true,
				list: [[`${get.translation(target)}获得的牌`, cards], ["你获得的牌"]],
				processAI: (list) => {
					const player = _status.event.player;
					const target = _status.event.getTrigger().player;
					const att = get.attitude(player, target);
					const cards = _status.event.cards;
					const cardx = cards.filter((card) => card.name === "du");
					const cardy = cards.removeArray(cardx);
					switch (get.sgn(att)) {
						case 1: return [cards, []];
						case 0: return [cardx, cardy];
						case -1: {
							let num = Math.ceil(cards.length / 2) + (cards.length % 2 === 0 ? 1 : 0);
							if (num > 1 && player.hasSkill("twchungang")) num--;
							if (get.damageEffect(target, player, player) <= 0 || num > 2 || cardx.length > cardy.length) return [cardx, cardy];
							let num2 = cardy.length - cardx.length;
							num2 = Math.ceil(num2 / 2) + (num2 % 2 === 0 ? 1 : 0);
							cardy.sort((a, b) => get.value(b) - get.value(a));
							cardx.addArray(cardy.slice(num, cardy.length));
							return [cardx, cardy.slice(0, num)];
						}
					}
				}
			}).set("cards", cards).forResult();
			if (result?.bool) {
				await target.gain({
					cards: result.moved[0],
					animate: "gain2"
				});
				await player.gain({
					cards: result.moved[1],
					animate: "gain2"
				});
				if (result.moved[0].length > result.moved[1].length) {
					if ((await player.chooseBool({
						prompt: `是否对${get.translation(target)}造成1点伤害？`,
						choice: get.damageEffect(target, player, player) > 0
					}).forResult())?.bool) {
						player.line(target);
						await target.damage();
					}
				}
			}
		},
		subSkill: { sunben: {
			charlotte: true,
			init(player, skill) {
				player.setStorage(`${skill}_limit`, game.players.length + game.dead.length);
				player.setStorage(skill, 0, true);
			},
			onremove(player, skill) {
				player.setStorage(`${skill}_limit`, null);
				player.setStorage(skill, null, true);
			},
			mark: true,
			intro: {
				markcount(num) {
					return (num || 0).toString();
				},
				content(storage, player) {
					return `弃牌堆进入牌进度：${storage || 0}/${player.countMark("twlijian_sunben_limit")}`;
				}
			},
			trigger: { global: [
				"loseAfter",
				"cardsDiscardAfter",
				"loseAsyncAfter",
				"equipAfter"
			] },
			filter(event, player) {
				const cards = event.getd();
				if (!cards.length) return false;
				const list = cards.slice();
				game.checkGlobalHistory("cardMove", (evt) => {
					if (evt === event || evt.getParent() === event || evt.name !== "lose" && evt.name !== "cardsDiscard") return false;
					if (evt.name === "lose" && evt.position !== ui.discardPile) return false;
					list.removeArray(evt.cards);
				}, event);
				return list.length > 0;
			},
			forced: true,
			popup: false,
			firstDo: true,
			async content(event, trigger, player) {
				const cards = trigger.getd().slice();
				game.checkGlobalHistory("cardMove", (evt) => {
					if (evt === trigger || evt.getParent() === trigger || evt.name !== "lose" && evt.name !== "cardsDiscard") return false;
					if (evt.name === "lose" && evt.position !== ui.discardPile) return false;
					cards.removeArray(evt.cards);
				}, trigger);
				player.addMark("twlijian_sunben", cards.length, false);
				if (player.countMark("twlijian_sunben") >= player.countMark("twlijian_sunben_limit")) {
					player.removeSkill("twlijian_sunben");
					if (player.hasSkill("twlijian", null, null, false) && !player.hasSkill("twlijian")) {
						player.popup("力谏");
						player.restoreSkill("twlijian");
						game.log(player, "恢复了技能", "#g【力谏】");
					}
				}
			}
		} }
	},
	twchungang: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame"
		},
		enable: "phaseUse",
		filter(event, player, name) {
			if (!name) return !player.hasSkill("twchungang_used");
			return event.name != "phase" || game.phaseNumber == 0;
		},
		filterTarget: true,
		selectTarget: [1, 2],
		multiline: true,
		multitarget: true,
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget(get.prompt2(event.skill), [1, 2]).set("ai", (target) => {
				const player = get.player();
				return get.effect(target, { name: "draw" }, player, player);
			}).forResult();
		},
		async content(event, trigger, player) {
			if (!event.triggername) player.addTempSkill("twchungang_used", { global: "phaseChange" });
			const skill = `${event.name}_${player.playerid}`;
			game.addTempTag(skill, `纯刚·${get.translation(player.name)}`);
			const draw = async (target) => {
				target.addSkill("twchungang_effect");
				const next = target.draw("nodelay");
				next.gaintag.add(skill);
				await next;
			};
			await game.doAsyncInOrder(event.targets, draw);
		},
		ai: {
			order: 9,
			result: { target: 1 }
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true
			},
			effect: {
				charlotte: true,
				trigger: { player: "useCard" },
				getIndex(event, player) {
					return event.cards ?? [];
				},
				filter(event, player, name, card) {
					if (!card?.cardid) return false;
					return player.hasHistory("lose", (evt) => {
						if ((evt.relatedEvent || evt.getParent()) != event) return false;
						return evt.gaintag_map[card.cardid]?.some((tag) => {
							return tag.startsWith("twchungang_") && tag.slice(11) !== player.playerid;
						});
					});
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					await player.chooseToDiscard("he", true);
				}
			}
		}
	},
	old_twchungang: {
		audio: "twchungang",
		init: () => {
			game.addGlobalSkill("old_twchungang_global", null, null, false);
		},
		onremove: (player) => {
			if (!game.hasPlayer((i) => {
				return i.hasSkill("old_twchungang");
			}, true)) game.removeGlobalSkill("old_twchungang_global");
		},
		trigger: { global: ["gainAfter", "loseAsyncAfter"] },
		filter(event, player) {
			var evt = event.getParent("phaseDraw");
			return game.hasPlayer((target) => {
				if (target == player || evt && evt.player == target) return false;
				return event.getg(target).length > 1 && target.countCards("he");
			});
		},
		forced: true,
		logTarget(event, player) {
			var evt = event.getParent("phaseDraw");
			return game.filterPlayer((target) => {
				if (target == player || evt && evt.player == target) return false;
				return event.getg(target).length > 1 && target.countCards("he");
			});
		},
		async content(event, trigger, player) {
			for (const target of lib.skill.old_twchungang.logTarget(trigger, player)) target.chooseToDiscard({
				position: "he",
				forced: true
			});
		},
		subSkill: { global: {
			trigger: { player: "dieAfter" },
			filter(event, player) {
				return !game.hasPlayer((i) => i.hasSkill("old_twchungang", null, null, false), true);
			},
			silent: true,
			forceDie: true,
			charlotte: true,
			async content(event, trigger, player) {
				game.removeGlobalSkill("old_twchungang_global");
			},
			ai: { effect: { target(card, player, target) {
				if ((get.tag(card, "gain") || 0) < 2 && (get.tag(card, "draw") || 0) < 2) return;
				let evt = _status.event.getParent("phaseDraw"), dis = game.countPlayer((i) => {
					return target !== i && i.hasSkill("old_twchungang");
				});
				if (!dis || evt && evt.player === target) return;
				return [1, -dis];
			} } }
		} }
	},
	twshijun: {
		global: "twshijun_global",
		audio: 2,
		zhuSkill: true,
		ai: { combo: "yishe" },
		subSkill: { global: {
			audio: "twshijun",
			usable: 1,
			enable: "phaseUse",
			forceaudio: true,
			filter(event, player) {
				return player.group === "qun" && game.hasPlayer((current) => current !== player && current.hasZhuSkill("twshijun", player) && !current.getExpansions("yishe").length);
			},
			filterTarget(card, player, target) {
				return target !== player && target.hasZhuSkill("twshijun", player) && !target.getExpansions("yishe").length;
			},
			prompt: "摸一张牌然后将一张牌作为“米”置于主公的武将牌上",
			async content(event, trigger, player) {
				const { target } = event;
				await player.draw();
				if (!player.hasCards("he")) return;
				const result = await player.chooseCard({
					prompt: `将一张牌置于${get.translation(target)}的武将牌上`,
					position: "he",
					forced: true
				}).forResult();
				if (!result.bool) return;
				await target.addToExpansion({
					cards: result.cards,
					source: player,
					animate: "give",
					gaintag: ["yishe"]
				});
			},
			ai: {
				order: 7,
				result: { target: 1 }
			}
		} }
	},
	twjuxiang: {
		global: "twjuxiang_global",
		zhuSkill: true,
		subSkill: { global: {
			audio: "twjuxiang",
			usable: 1,
			enable: "phaseUse",
			forceaudio: true,
			filter(event, player) {
				return player.countCards("e") && player.group == "qun" && game.hasPlayer(function(target) {
					return target != player && target.hasZhuSkill("twjuxiang", player) && player.countCards("e", (card) => target.hasEmptySlot(get.subtype(card)) || target.hasDisabledSlot(get.subtype(card)));
				});
			},
			filterTarget(card, player, target) {
				return target != player && target.hasZhuSkill("twjuxiang", player) && (target.hasEmptySlot(get.subtype(ui.selected.cards[0])) || target.hasDisabledSlot(get.subtype(ui.selected.cards[0])));
			},
			filterCard: { type: "equip" },
			position: "e",
			check(card) {
				return get.value(card);
			},
			prompt: "将装备区中的一张牌置入主公的装备区中或恢复主公的对应装备栏",
			discard: false,
			lose: false,
			async content(event, trigger, player) {
				const { target, cards } = event;
				if (target.hasEmptySlot(get.subtype(cards[0]))) {
					player.$give(cards[0], target, false);
					target.equip(cards[0]);
				} else {
					target.gain({
						cards: [cards[0]],
						source: player,
						animate: "give"
					});
					target.enableEquip(get.subtype(cards[0]));
				}
			},
			ai: {
				order: 7,
				result: { target: 1 }
			}
		} }
	},
	twpolu: {
		audio: "repolu",
		trigger: { global: ["dieAfter", "die"] },
		forceDie: true,
		zhuSkill: true,
		filter(event, player, name) {
			if (!player.hasZhuSkill("twpolu")) return false;
			if (event.player != player && player.isDead()) return false;
			if (name == "dieAfter" && event.source && event.source.group == "wu") return true;
			if (name == "die" && event.player.group == "wu") return true;
			return false;
		},
		async cost(event, trigger, player) {
			const num = player.getAllHistory("useSkill", (evt) => evt.skill == event.skill).length + 1;
			event.result = await player.chooseTarget([1, 1e400], get.prompt(event.skill), `令任意名角色摸${get.cnNumber(num)}张牌`).set("forceDie", true).set("ai", (target) => {
				const player = get.player();
				return get.attitude(player, target);
			}).forResult();
		},
		async content(event, trigger, player) {
			const num = player.getAllHistory("useSkill", (evt) => evt.skill == event.name).length;
			await game.asyncDraw(event.targets.sortBySeat(), num);
			await game.delay();
		}
	},
	twqiushou: {
		trigger: { global: "useCardAfter" },
		filter(event, player) {
			if (event.card.name !== "nanman") return false;
			let num = 0;
			let bool = false;
			for (const target of event.targets) {
				if (!target.isAlive()) bool = true;
				target.getHistory("damage", (evt) => {
					if (evt.getParent(2) === event) num += evt.num;
				});
			}
			return player.hasZhuSkill("twqiushou") && (bool || num > 3);
		},
		zhuSkill: true,
		forced: true,
		logTarget(event, player) {
			return game.filterPlayer((target) => {
				return ["shu", "qun"].includes(target.group);
			});
		},
		async content(event, trigger, player) {
			await game.asyncDraw(lib.skill.twqiushou.logTarget(trigger.player));
			await game.delayx();
		}
	},
	twzhuiting: {
		zhuSkill: true,
		audio: 2,
		global: "twzhuiting_global",
		subSkill: { global: {
			hiddenWuxie(player, info) {
				if (player.group != "wei" && player.group != "qun") return false;
				const target = info.target, card = info.card;
				if (!target || target == player || !target.hasZhuSkill("twzhuiting")) return false;
				if (_status.connectMode && player.countCards("hs") > 0) return true;
				const color = get.color(card, false);
				if (color == "none") return false;
				return player.hasCard((card) => get.color(card) == color, "hes");
			},
			audio: "twzhuiting",
			forceaudio: true,
			enable: "chooseToUse",
			filter(event, player) {
				if (event.type != "wuxie" || player.group != "wei" && player.group != "qun") return false;
				const info = event.info_map, target = info.target, card = info.card;
				if (!target || target == player || !target.hasZhuSkill("twzhuiting")) return false;
				const color = get.color(card, false);
				if (color == "none") return false;
				return player.hasCard((card) => get.color(card) == color, "hes");
			},
			filterCard(card) {
				const info = _status.event.info_map;
				return info && get.color(card) == get.color(info.card, false);
			},
			viewAs: { name: "wuxie" },
			position: "hes",
			prompt() {
				const info = _status.event.info_map;
				return "将一张" + get.translation(get.color(info.card)) + "牌当作【无懈可击】对" + get.translation(info.target) + "使用";
			},
			check(card) {
				return 8 - get.value(card);
			}
		} }
	},
	twniju: {
		audio: 2,
		zhuSkill: true,
		trigger: { global: "compare" },
		priority: 1,
		filter(event, player) {
			if (!player.hasZhuSkill("twniju")) return false;
			if (event.iwhile || event.target && event.compareMeanwhile) return false;
			const participant = [event.player];
			if (event.targets) participant.addArray(event.targets);
			else participant.add(event.target);
			return participant.includes(player);
		},
		async cost(event, trigger, player) {
			const num = game.countPlayer((current) => current.group === "qun");
			const dialog = [
				get.prompt("twniju"),
				`<div class="text center">令一张拼点牌的点数+${num}或-${num}</div>`,
				[[["add", "增加"], ["subtract", "减少"]], "tdnodes"]
			];
			const lose_list = trigger.lose_list.slice().sort((a, b) => lib.sort.seat(a[0], b[0]));
			dialog.push(`<div class="text center">${lose_list.map((list) => {
				return get.translation(list[0]);
			}).join("　 / 　")}</div>`);
			const cards = lose_list.map((list) => list[1]).flat();
			dialog.push(cards);
			const result = await player.chooseButton({
				createDialog: dialog,
				selectButton: 2,
				filterButton: (button) => {
					const type = typeof button.link;
					if (ui.selected.buttons.length && type === typeof ui.selected.buttons[0].link) return false;
					return true;
				}
			}).forResult();
			if (!result.bool) {
				event.result = result;
				return;
			}
			const { links } = result;
			if (typeof links[0] !== "string") links.reverse();
			const [fn, card] = links;
			event.result = {
				bool: true,
				targets: [lose_list.find((item) => {
					if (Array.isArray(item[1])) return item[1].includes(card);
					return item[1] === card;
				})[0]],
				cost_data: {
					fn,
					card,
					num
				}
			};
		},
		async content(event, trigger, player) {
			const selectedPlayer = event.targets[0];
			const { fn, card, num } = event.cost_data;
			selectedPlayer.addTempSkill("twniju_change");
			if (!selectedPlayer.storage.twniju_change) selectedPlayer.storage.twniju_change = [];
			selectedPlayer.storage.twniju_change.push([
				fn,
				num,
				card
			]);
			player.when("chooseToCompareAfter").filter((evt) => evt === trigger).step(async (event, trigger, player) => {
				const num1 = trigger.result.num1;
				const num2 = trigger.result.num2;
				let bool = false;
				if (typeof num1 === "number" && typeof num2 === "number") {
					if (num1 === num2) bool = true;
				} else {
					const num1List = num1.toUniqued();
					if (num1List.concat(num2).toUniqued().length < num1List.length + num2.length) bool = true;
				}
				if (bool) await player.draw(num);
			});
		},
		subSkill: { change: {
			trigger: { global: "compare" },
			filter(event, player) {
				const storage = player.getStorage("twniju_change");
				if (!storage.length) return false;
				if ((player !== event.player || event.iwhile) && player !== event.target) return false;
				return event.lose_list.some((list) => {
					const cards = Array.isArray(list[1]) ? list[1] : [list[1]];
					return list[0] === player && storage.some((s) => cards.includes(s[2]));
				});
			},
			charlotte: true,
			forced: true,
			silent: true,
			async content(event, trigger, player) {
				const [fn, num] = player.getStorage("twniju_change").find((s) => {
					return trigger.lose_list.some((list) => {
						const cards = Array.isArray(list[1]) ? list[1] : [list[1]];
						return list[0] === player && cards.includes(s[2]);
					});
				});
				const numId = player === trigger.player ? "num1" : "num2";
				if (fn === "add") trigger[numId] += num;
				else trigger[numId] -= num;
				if (trigger[numId] > 13) trigger[numId] = 13;
				else if (trigger[numId] < 1) trigger[numId] = 1;
				game.log(player, "的拼点牌点数", fn === "add" ? "+" : "-", num);
			}
		} }
	},
	twchongwang: {
		init(player) {
			player.storage.twchongwang = [];
			player.storage.twchongwangx = [];
		},
		mod: {
			playerEnabled(card, player, target) {
				if (!player.hasZhuSkill("twchongwang")) return;
				if (get.tag(card, "damage") > 0 && player.storage.twchongwangx.includes(target)) return false;
			},
			targetEnabled(card, player, target) {
				if (!target.hasZhuSkill("twchongwang")) return;
				if (get.tag(card, "damage") > 0 && target.storage.twchongwangx.includes(player)) return false;
			}
		},
		locked: false,
		onremove: true,
		global: "twchongwang_global",
		group: "twchongwang_clear",
		audio: 2,
		zhuSkill: true,
		subSkill: {
			clear: {
				charlotte: true,
				trigger: { player: "phaseAfter" },
				direct: true,
				async content(event, trigger, player) {
					player.storage.twchongwangx = [];
				}
			},
			global: {
				trigger: { player: "phaseUseBegin" },
				filter(event, player) {
					return player.group === "qun" && game.hasPlayer((current) => {
						return current !== player && current.hasZhuSkill("twchongwang", player) && !current.storage.twchongwang.includes(player);
					});
				},
				async cost(event, trigger, player) {
					event.result = await player.chooseCardTarget({
						prompt: "崇望：是否将一张牌交给主公并获得双重庇护？",
						selectCard: 1,
						filterCard: true,
						filterTarget(card, player, target) {
							return target !== player && target.hasZhuSkill("twchongwang", player) && !target.storage.twchongwang.includes(player);
						},
						position: "he",
						ai1(card) {
							if (card.name === "du") return 10;
							else if (ui.selected.cards.length && ui.selected.cards[0].name === "du") return 0;
							const player = _status.event.player;
							if (ui.selected.cards.length > 4 || !game.hasPlayer((current) => {
								return get.attitude(player, current) > 0 && !current.hasSkillTag("nogain");
							})) return 0;
							return 1 / Math.max(.1, get.value(card));
						},
						ai2(target) {
							const player = _status.event.player;
							let att = get.attitude(player, target);
							if (ui.selected.cards[0].name === "du") return -att;
							if (target.hasSkillTag("nogain")) att /= 6;
							return att;
						}
					}).forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					await target.gain({
						cards: event.cards,
						source: player,
						animate: "giveAuto"
					});
					target.storage.twchongwang.push(player);
					target.storage.twchongwangx.push(player);
				}
			}
		}
	},
	twhuiyuan: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			const evt = event.getParent("phaseUse");
			if (!evt || evt.player !== player) return false;
			const type = get.type2(event.card);
			return !player.hasHistory("gain", (evtx) => {
				if (evtx.getParent("phaseUse") !== evt) return false;
				return evtx.cards.some((card) => get.type2(card) === type);
			});
		},
		async cost(event, trigger, player) {
			const prompt2 = `展示一名角色的一张手牌。若展示牌为${get.translation(get.type2(trigger.card))}牌，则你获得之，否则其弃置之并摸一张牌。然后若其在你的攻击范围内，且你不在其攻击范围内，你对其造成1点伤害`;
			event.result = await player.chooseTarget({
				prompt: get.prompt(event.skill),
				prompt2,
				filterTarget: (card, player, target) => target.hasCards("h"),
				ai: (target) => {
					const player = _status.event.player;
					return -get.attitude(player, target) + (player.inRange(target) && !target.inRange(player) ? get.damageEffect(target, player, player) / 3 : 0);
				}
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const cardResult = await player.choosePlayerCard({
				target,
				position: "h",
				forced: true,
				prompt: `回援：展示${get.translation(target)}一张手牌`
			}).forResult();
			if (!cardResult.bool) return;
			const card = cardResult.cards[0];
			await target.showCards([card], `${get.translation(target)}【回援】展示`);
			if (get.type2(card) === get.type2(trigger.card)) {
				if (lib.filter.canBeGained(card, target, player)) await player.gain({
					cards: [card],
					source: target,
					animate: "giveAuto",
					bySelf: true
				});
			} else if (lib.filter.canBeDiscarded(card, target, player)) {
				await target.discard({
					cards: [card],
					discarder: player
				});
				await target.draw();
			}
			if (player.inRange(target) && !target.inRange(player)) {
				game.log(player, "触发了", "#y搏击", "效果");
				player.line(target);
				await target.damage({});
			}
		},
		ai: {
			expose: .2,
			threaten: 3
		}
	},
	twshoushou: {
		audio: 2,
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter"
		},
		filter(event, player) {
			if (!event.getg(player).length) return false;
			return game.hasPlayer((current) => {
				return event.getl(current).cards2.length;
			}) && game.hasPlayer((current) => {
				return current.inRange(player);
			});
		},
		forced: true,
		locked: false,
		group: "twshoushou_damage",
		onremove(player) {
			if (player.countMark("twshoushou_plus") - player.countMark("twshoushou_minus") == 0) player.removeSkill("twshoushou_distance");
		},
		async content(event, trigger, player) {
			player.addSkill("twshoushou_distance");
			player.addMark("twshoushou_plus", 1, false);
		},
		ai: { neg: true },
		subSkill: {
			damage: {
				audio: "twshoushou",
				trigger: {
					player: "damageEnd",
					source: "damageSource"
				},
				filter(event, player) {
					return game.hasPlayer((current) => {
						return current != player && !current.inRange(player);
					});
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.addSkill("twshoushou_distance");
					player.addMark("twshoushou_minus", 1, false);
				}
			},
			distance: {
				mark: true,
				marktext: "绶",
				intro: {
					markcount(storage, player) {
						return player.countMark("twshoushou_plus") - player.countMark("twshoushou_minus");
					},
					content(storage, player) {
						var dis = player.countMark("twshoushou_plus") - player.countMark("twshoushou_minus");
						return "其他角色至你的距离" + (dis >= 0 ? "+" : "") + dis;
					}
				},
				mod: { globalTo(from, to, distance) {
					return distance + to.countMark("twshoushou_plus") - to.countMark("twshoushou_minus");
				} }
			}
		}
	},
	twzhiqu: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			const count = get.cnNumber(game.countPlayer((current) => {
				return get.distance(player, current) <= 1;
			}));
			event.result = await player.chooseTarget({
				prompt: get.prompt(event.skill),
				prompt2: `选择一名其他角色并视为使用牌堆顶${count}张牌中的【杀】。若你与其均在对方的攻击范围内，你改为依次对其使用牌堆顶${count}张牌中的【杀】或锦囊牌。`,
				filterTarget: lib.filter.notMe,
				ai: (target) => {
					const player = _status.event.player;
					return get.effect(target, { name: "sha" }, player, player) * (get.distance(player, target) === 1 ? 2 : 1);
				}
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const fight = player.inRange(target) && target.inRange(player);
			if (fight) game.log(player, "触发了", "#y搏击", "效果");
			const cards = get.cards(game.countPlayer((current) => {
				return get.distance(player, current) <= 1;
			}));
			await game.cardsGotoOrdering(cards);
			for (const card of cards) {
				if (!player.isIn() || !target.isIn()) break;
				if (get.name(card) !== "sha" && (!fight || get.type2(card) !== "trick")) continue;
				await player.showCards([card], `${get.translation(player)}发动了【直取】`);
				await player.chooseUseTarget({
					card,
					forced: true,
					addCount: false,
					nodistance: true,
					filterTarget: (card, player, target) => {
						let evt = _status.event;
						if (_status.event.name === "chooseTarget") evt = evt.getParent();
						if (target !== player && target !== evt.twzhiqu_target) return false;
						return lib.filter.targetEnabledx(card, player, target);
					}
				}).set("twzhiqu_target", target);
			}
		}
	},
	twxianfeng: {
		audio: 2,
		trigger: { source: "damageSource" },
		filter(event, player) {
			if (!player.isPhaseUsing()) return false;
			if (player === event.player) return false;
			if (!event.player.isIn()) return false;
			if (!event.card) return false;
			return event.card.name === "sha" || get.type(event.card) === "trick" && get.tag(event.card, "damage");
		},
		logTarget: "player",
		check(event, player) {
			let att = get.attitude(player, event.player);
			if (att > 0) return true;
			if (!player.hasSkill("twzhiqu")) return false;
			let cnt = game.countPlayer((current) => get.distance(player, current) === 2);
			if (cnt > 2 || cnt === 2 && Math.abs(att) < 2 || cnt && Math.abs(att) < 1) return true;
			return false;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const choice = (() => {
				const att = get.attitude(target, player);
				if (att === 0) return 0;
				if (player.hasSkill("twzhiqu")) {
					const cnt = game.countPlayer((current) => get.distance(player, current) === 2);
					if (att > 0) {
						if (cnt || player.needsToDiscard(1)) return 0;
						return 1;
					}
					if (!cnt) return 0;
					if (cnt >= 2 || get.distance(target, player, "attack") === 2 || get.distance(target, player) === 2) return 1;
					return 0;
				}
				if (att < 0 || player.needsToDiscard(1) && game.hasPlayer((current) => current !== player && current !== target && !player.inRange(current))) return 0;
				return [0, 1].randomGet();
			})();
			if ((await target.chooseControl({
				choiceList: [`你摸一张牌，然后直到${get.translation(player)}下个回合开始时，其至其他角色的距离-1`, `${get.translation(player)}摸一张牌，然后直到其下个回合开始时，你至其的距离-1`],
				prompt: "先锋：请选择一项",
				ai: () => _status.event.choice
			}).set("choice", choice).forResult()).index === 0) {
				const draw = target.draw();
				player.addTempSkill("twxianfeng_me", { player: "phaseBegin" });
				player.addMark("twxianfeng_me", 1, false);
				await draw;
			} else {
				const draw = player.draw();
				target.addSkill("twxianfeng_others");
				game.broadcastAll((target, id) => {
					if (!target.storage.twxianfeng_others) target.storage.twxianfeng_others = {};
					if (typeof target.storage.twxianfeng_others[id] !== "number") target.storage.twxianfeng_others[id] = 1;
					else target.storage.twxianfeng_others[id]++;
				}, target, player.playerid);
				await draw;
			}
		},
		subSkill: {
			me: {
				charlotte: true,
				mark: true,
				intro: { content: "至其他角色的距离-#" },
				mod: { globalFrom(from, to, distance) {
					return distance - from.countMark("twxianfeng_me");
				} }
			},
			others: {
				trigger: { global: ["phaseBegin", "die"] },
				filter(event, player) {
					return player.storage.twxianfeng_others && player.storage.twxianfeng_others[event.player.playerid];
				},
				charlotte: true,
				mark: true,
				forced: true,
				intro: {
					markcount(storage, player) {
						let max = 0;
						for (const id in storage) if (storage[id] > max) max = storage[id];
						return max;
					},
					content(storage, player) {
						if (!storage) return "";
						let str = "";
						const map = _status.connectMode ? lib.playerOL : game.playerMap;
						for (const id in storage) str += `至${get.translation(map[id])}的距离-${storage[id]}、`;
						return str.slice(0, -1);
					}
				},
				async content(event, trigger, player) {
					delete player.storage.twxianfeng_others[trigger.player.playerid];
					if (get.is.empty(player.storage.twxianfeng_others)) player.removeSkill("twxianfeng_others");
				},
				mod: { globalFrom(from, to, distance) {
					if (from.storage.twxianfeng_others && typeof from.storage.twxianfeng_others[to.playerid] === "number") return distance - from.storage.twxianfeng_others[to.playerid];
				} }
			}
		}
	},
	twxuechang: {
		audio: 2,
		enable: "phaseUse",
		usable: 2,
		filterTarget(card, player, target) {
			return player.canCompare(target, true);
		},
		async content(event, trigger, player) {
			const { target } = event;
			await player.draw();
			if (!player.canCompare(target)) return;
			if ((await player.chooseToCompare(target).forResult())?.bool) {
				if (!target.countGainableCards(player, "he")) return;
				else {
					const result2 = await player.gainPlayerCard(target, "he", [1, 2], true).forResult();
					if (result2?.cards?.length) {
						if (result2.cards.some((card) => get.type(card) == "equip")) {
							const card = {
								name: "sha",
								isCard: true
							};
							if (player.canUse(card, target, false, false)) await player.useCard(card, target, "noai", false);
						}
					}
				}
			} else {
				await player.damage(target);
				player.addSkill("twxuechang_add");
				if (!player.storage.twxuechang_add) player.storage.twxuechang_add = {};
				if (!player.storage.twxuechang_add[target.playerid]) player.storage.twxuechang_add[target.playerid] = 0;
				player.storage.twxuechang_add[target.playerid]++;
				player.markSkill("twxuechang_add");
			}
		},
		ai: {
			order: 6.5,
			result: { target(player, target) {
				var hs = player.getCards("h").sort(function(a, b) {
					return get.number(b) - get.number(a);
				});
				var ts = target.getCards("h").sort(function(a, b) {
					return get.number(b) - get.number(a);
				});
				if (!hs.length || !ts.length) return 0;
				if (get.attitude(player, target) < 0 && (get.number(hs[0]) > get.number(ts[0]) || get.number(hs[0]) - ts.length >= 9 + Math.min(2, player.hp / 2))) return get.sgnAttitude(player, target) * get.effect(target, { name: "shunshou_copy2" }, player, player);
				return 0;
			} }
		},
		subSkill: { add: {
			audio: "twxuechang",
			trigger: { source: "damageBegin1" },
			filter(event, player) {
				return player.storage.twxuechang_add && player.storage.twxuechang_add[event.player.playerid];
			},
			forced: true,
			charlotte: true,
			async content(event, trigger, player) {
				trigger.num += player.storage.twxuechang_add[trigger.player.playerid];
				delete player.storage.twxuechang_add[trigger.player.playerid];
				if (get.is.empty(player.storage.twxuechang_add)) player.removeSkill("twxuechang_add");
				else player.markSkill("twxuechang_add");
			},
			marktext: "偿",
			intro: { content(storage, player) {
				if (!storage) return "";
				var str = "";
				var map = _status.connectMode ? lib.playerOL : game.playerMap;
				for (var i in storage) str += "<li>下次对" + get.translation(map[i]) + "造成的伤害+" + storage[i];
				return str;
			} }
		} }
	},
	twduoren: {
		audio: 2,
		trigger: { global: "dieAfter" },
		check(event, player) {
			return event.player.getStockSkills(true, true).filter((skill) => {
				if (player.hasSkill(skill, null, false, false)) return false;
				const info = get.info(skill);
				return info && !info.hiddenSkill && !info.zhuSkill && !info.charlotte;
			}).length > 0;
		},
		prompt2(event, player) {
			const skills = event.player.getStockSkills(true, true).filter((skill) => {
				const info = get.info(skill);
				return info && !info.hiddenSkill && !info.zhuSkill && !info.charlotte;
			});
			let str1 = "";
			for (const i of skills) str1 += "〖" + get.translation(i) + "〗、";
			str1 = str1.slice(0, str1.length - 1);
			let str2 = "";
			for (const i of player.getSkills(null, false, false).filter((skill) => {
				const info = get.info(skill);
				return info && !info.charlotte && !player.getStockSkills(true, true).includes(skill);
			})) str2 += "〖" + get.translation(i) + "〗、";
			str2 = str2.slice(0, str2.length - 1);
			return `${str2.length ? `失去${str2}，然后` : ""}${str1.length ? "获得" + str1 : "听一句技能配音"}`;
		},
		filter(event, player) {
			return event.player != player && (player.hasAllHistory("sourceDamage", (evt) => evt.player == event.player) || player.hasAllHistory("damage", (evt) => evt.source == event.player)) && !event.reserveOut;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.changeSkills(trigger.player.getStockSkills(true, true).filter((skill) => {
				const info = get.info(skill);
				return info && !info.hiddenSkill && !info.zhuSkill && !info.charlotte;
			}), player.getSkills(null, false, false).filter((skill) => {
				const info = get.info(skill);
				return info && !info.charlotte && !player.getStockSkills(true, true).includes(skill);
			}));
		}
	},
	twyanshi: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return event.twyanshi?.length > 0 && player.countCards("hs") > 0;
		},
		onChooseToUse(event) {
			if (game.online || event.twyanshi) return;
			const targets = game.filterPlayer((current) => {
				return current.hasMark("twyanshi_mark");
			}), player = event.player;
			if (!targets?.length) {
				event.set("twyanshi", []);
				return;
			}
			const list = get.inpileVCardList((list) => {
				const info = lib.card[list[2]];
				if (!info || info.notarget || info.selectTarget && info.selectTarget != 1) return false;
				if (!get.tag({ name: list[2] }, "damage")) return false;
				return targets?.some((target) => player.canUse(list[2], target));
			});
			event.set("twyanshi", list);
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("言誓", [event.twyanshi, "vcard"], "hidden");
			},
			check(button) {
				var player = _status.event.player, card = { name: button.link[2] };
				return player.getUseValue(card);
			},
			backup(links, player) {
				return {
					audio: "twyanshi",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						storage: { twyanshi: true }
					},
					ai1: (card) => 7 - get.value(card),
					async precontent(event, trigger, player) {
						player.addTempSkill("twyanshi_remove");
					},
					filterCard: true,
					position: "hs",
					popname: true
				};
			},
			prompt(links, player) {
				return `将一张手牌当做${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}对有“誓”的角色使用`;
			}
		},
		ai: {
			order: 6,
			result: { player: 1 }
		},
		locked: false,
		mod: { playerEnabled(card, player, target) {
			if (card?.storage?.twyanshi && !target?.hasMark("twyanshi_mark")) return false;
		} },
		onremove: true,
		intro: { content: "players" },
		group: ["twyanshi_hurt", "twyanshi_init"],
		subSkill: {
			hurt: {
				audio: "twyanshi",
				trigger: { global: "damageEnd" },
				forced: true,
				locked: false,
				filter(event, player) {
					if (!player.getStorage("twyanshi").includes(event.player) && player != event.player) return false;
					return event.player.getHistory("damage").indexOf(event) == 0;
				},
				async content(event, trigger, player) {
					await player.draw(3);
					if (trigger.source?.isIn() && trigger.source.countMark("twyanshi_mark") < 3) {
						const target = trigger.source;
						player.line(target, "green");
						target.addMark("twyanshi_mark", 1);
					}
				}
			},
			init: {
				audio: "twyanshi",
				trigger: {
					global: "phaseBefore",
					player: "enterGame"
				},
				locked: true,
				filter(event, player) {
					return game.hasPlayer((current) => current != player) && (event.name != "phase" || game.phaseNumber == 0);
				},
				async cost(event, trigger, player) {
					event.result = await player.chooseTarget("言誓：选择一名其他角色", lib.filter.notMe, true).set("ai", (target) => get.attitude(_status.event.player, target)).forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					player.markAuto("twyanshi", [target]);
				}
			},
			remove: {
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return event.card?.storage?.twyanshi && event.targets?.some((target) => {
						return target.isIn() && target.countMark("twyanshi_mark");
					});
				},
				charlotte: true,
				async cost(event, trigger, player) {
					const targets = trigger.targets.filter((target) => {
						return target.isIn() && target.countMark("twyanshi_mark");
					});
					player.line(targets, "fire");
					targets.forEach((target) => {
						target.removeMark("twyanshi_mark", 1);
					});
				}
			},
			backup: {},
			mark: {
				marktext: "誓",
				intro: {
					name: "誓",
					name2: "誓",
					content: "mark"
				}
			}
		}
	},
	twrenchou: {
		audio: 2,
		trigger: { global: ["die", "dieAfter"] },
		forced: true,
		forceDie: true,
		filter(event, player, name) {
			if (name == "die") return event.player == player && player.getStorage("twyanshi").some((i) => i.isIn());
			return player.getStorage("twyanshi").includes(event.player);
		},
		skillAnimation: true,
		animationColor: "water",
		async content(event, trigger, player) {
			if (trigger.player == player) {
				for (const current of player.getStorage("twyanshi").sortBySeat(_status.currentPhase)) if (current.isIn()) {
					player.line(current, "green");
					await current.addSkills("twyanshi");
				}
			} else player.addSkill("twrenchou_fuqi");
		},
		ai: { combo: "twyanshi" },
		subSkill: {
			fuqi: {
				trigger: { player: "useCard" },
				charlotte: true,
				filter(event, player) {
					return (get.info("twrenchou_fuqi")?.logTarget(event, player))?.length;
				},
				logTarget(event, player) {
					return game.filterPlayer((current) => {
						return current.countMark("twyanshi_mark");
					});
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					trigger.directHit.addArray(event.targets);
				}
			},
			ai: { ai: { effect: { target(card, player, target) {
				if (!get.tag(card, "damage")) return;
				if (target.hp > 1) return;
				var num = 0;
				game.filterPlayer((current) => {
					if (current.getStorage("twyanshi").some((i) => target == i)) num += current.hp;
				});
				for (var targetx of target.getStorage("twyanshi").filter((i) => i.isIn())) num += targetx.hp;
				if (num >= player.hp) return 0;
				if (num > 0) return [
					1,
					0,
					0,
					.5 - 1.5 * num
				];
			} } } }
		}
	},
	twliexi: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.hasCards("he");
		},
		chooseAi: (event, player) => {
			const cards = [];
			const wq = [];
			player.getCards("he", (card) => {
				if (!lib.filter.cardDiscardable(card, player)) return false;
				if (get.subtype(card) === "equip1") wq.push([
					get.value(card, player),
					card.cardid,
					true
				]);
				else cards.push([get.value(card, player), card.cardid]);
			});
			cards.sort((a, b) => a[0] - b[0]);
			wq.sort((a, b) => a[0] - b[0]);
			const targets = [];
			const damage = get.damageEffect(player, player, event.player);
			game.countPlayer((cur) => {
				if (player === cur) return false;
				const eff = get.damageEffect(cur, player, event.player);
				const dui = eff + damage - 2 * (wq.length ? wq[0][0] : cards[0][0]);
				if (eff <= 0) {
					if (dui > 0) targets.push([
						cur,
						dui,
						[wq.length ? wq[0][1] : cards[0][1]]
					]);
					return false;
				}
				if (cards.length + wq.length <= cur.hp && (!wq.length || dui <= 0)) return false;
				let allcards = cards.concat(wq).sort((a, b) => a[0] - b[0]);
				let can;
				if (allcards.length <= cur.hp) {
					targets.push([
						cur,
						dui,
						[wq[0][1]]
					]);
					return false;
				}
				can = eff - allcards.slice(0, cur.hp + 1).reduce((acc, val) => acc + val[0], 0);
				if (!wq.length) {
					if (can > 0) targets.push([
						cur,
						can,
						allcards.slice(0, cur.hp + 1).map((i) => i[1])
					]);
					return false;
				}
				const other = [wq[0]];
				for (const card of allcards) {
					if (other.length > cur.hp) break;
					if (wq[0][1] === card[1]) continue;
					other.push(card);
				}
				if (can < 2 * eff - other.reduce((acc, val) => acc + val[0], 0)) {
					can = 2 * eff - other.reduce((acc, val) => acc + val[0], 0);
					allcards = other.map((i) => i[1]);
				}
				if (dui > can) {
					can = dui;
					allcards = [wq[0][1]];
				}
				if (can > 0) targets.push([
					cur,
					can,
					allcards
				]);
			});
			if (targets.length) return targets.sort((a, b) => b[1] - a[1])[0];
			return [
				null,
				0,
				[]
			];
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseCardTarget({
				filterCard: lib.filter.cardDiscardable,
				selectCard: [1, 1e400],
				position: "he",
				filterTarget: lib.filter.notMe,
				prompt: get.prompt2(event.skill),
				aiSelected: lib.skill.twliexi.chooseAi(_status.event, player),
				ai1(card) {
					if (get.event().aiSelected[2].includes(card.cardid)) return 30 - get.value(card);
					return 0;
				},
				ai2(target) {
					if (get.event().aiSelected[0] === target) return 10;
					return 0;
				},
				allowChooseAll: true
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const cards = event.cards;
			await player.discard({ cards });
			if (cards.length > target.hp) await target.damage();
			else await player.damage({ source: target });
			if (!cards.some((card) => get.subtype(card) === "equip1")) return;
			await game.delayx();
			await target.damage();
		}
	},
	twshezhong: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		direct: true,
		async content(event, trigger, player) {
			const damage = player.getHistory("sourceDamage").length;
			if (damage) {
				const minusResult = await player.chooseTarget({
					prompt: get.prompt("twshezhong"),
					prompt2: `令至多${get.cnNumber(damage)}名其他角色下个摸牌阶段的摸牌数-1`,
					selectTarget: [1, damage],
					filterTarget: lib.filter.notMe,
					ai: (target) => -get.attitude(_status.event.player, target)
				}).forResult();
				if (minusResult.bool) {
					player.logSkill("twshezhong", minusResult.targets);
					for (const target of minusResult.targets) {
						target.addSkill("twshezhong_minus");
						target.addMark("twshezhong_minus", 1, false);
					}
				}
			}
			const targets = [];
			for (const evt of player.getHistory("damage")) if (evt.source && evt.source.isIn()) targets.add(evt.source);
			if (!targets.length) return;
			const drawResult = await player.chooseTarget({
				prompt: get.prompt("twshezhong"),
				prompt2: "将手牌摸至一名与一名本回合对你造成过伤害的角色的体力值相同，且至多摸至五张",
				filterTarget: (card, player, target) => targets.includes(target),
				ai: (target) => Math.max(.1, target.hp - _status.event.player.countCards("h"))
			}).forResult();
			if (drawResult.bool) {
				const target = drawResult.targets[0];
				player.logSkill("twshezhong", target);
				const num = Math.min(target.hp, 5) - player.countCards("h");
				if (num > 0) await player.draw(num);
			}
		},
		subSkill: { minus: {
			trigger: { player: "phaseDrawBegin" },
			forced: true,
			onremove: true,
			async content(event, trigger, player) {
				const num = player.countMark("twshezhong_minus");
				trigger.num -= num;
				game.log(player, "的额定摸牌数", `#g-${num}`);
				player.removeSkill("twshezhong_minus");
			},
			mark: true,
			intro: { content: "额定摸牌数-#" }
		} }
	},
	twkaizeng: {
		audio: 2,
		global: "twkaizeng_want",
		refuseInfo: ["不给", "拒绝"],
		subSkill: {
			want: {
				audio: "twkaizeng",
				forceaudio: true,
				enable: "phaseUse",
				charlotte: true,
				prompt: "点击“确定”来寻求施舍",
				filter(event, player) {
					if (player.hasSkill("twkaizeng_used")) return false;
					return game.hasPlayer((current) => current != player && current.hasSkill("twkaizeng") && current.countCards("h"));
				},
				chooseButton: {
					dialog(event, player) {
						const targets = game.filterPlayer((current) => current != player && current.hasSkill("twkaizeng") && current.countCards("h"));
						return ui.create.dialog("###慨赠###选择一种基本牌的牌名或非基本牌的类型，然后令" + get.translation(targets) + (targets.length > 1 ? "中的一人" : "") + "选择是否交给你任意张手牌");
					},
					chooseControl() {
						const list = [];
						const basic = [];
						for (let i = 0; i < lib.inpile.length; i++) {
							const name = lib.inpile[i];
							const type = get.type2(name);
							if (type == "basic") {
								list.push(name);
								basic.push(name);
							} else list.add(type);
						}
						list.push("cancel2");
						return list;
					},
					check(event, player) {
						if (Math.random() < .4) {
							const list = get.event().controls.slice();
							list.remove("du");
							return list.randomGet();
						}
						const targets = game.filterPlayer((current) => current != player && current.hasSkill("twkaizeng") && current.countCards("h"));
						targets.sort((a, b) => get.attitude(player, b) - get.attitude(player, a));
						const cards = targets[0].getCards("h");
						const list = [];
						for (const card of cards) {
							const type = get.type2(card);
							if (type == "basic") list.add(get.name(card));
							else list.add(type);
						}
						const need = ["trick", "equip"].randomSort();
						need.addArray(["sha", "jiu"].randomSort());
						for (const type of need) if (list.includes(type)) return type;
						return list.randomGet();
					},
					backup(result, player) {
						return {
							audio: "twkaizeng",
							type: result.control,
							log: false,
							delay: false,
							filterTarget(card, player, target) {
								return target.hasSkill("twkaizeng");
							},
							selectTarget() {
								const player = get.player();
								return game.filterPlayer((current) => current != player && current.hasSkill("twkaizeng") && current.countCards("h")).length > 1 ? 1 : -1;
							},
							prepare(cards, player, targets) {
								targets[0].logSkill("twkaizeng_want", player);
							},
							async content(event, trigger, player) {
								player.addTempSkill("twkaizeng_used", "phaseUseAfter");
								const { target, name } = event;
								const type = lib.skill[name].type;
								const isbasic = lib.card[type];
								const { bool, cards } = await target.chooseToGive(player, `慨赠：是否交给${get.translation(player)}任意张手牌？`, `若你以此法：交给其至少两张牌，你摸一张牌；交给其的牌包含${get.translation(type)}${isbasic ? "" : "牌"}，你获得一张不为此牌名或类型的牌`, [1, 1e400]).set("allowChooseAll", true).set("ai", (card) => {
									const { player, target, goon, type } = get.event();
									if (!goon) return -get.value(card);
									if (ui.selected.cards.length > player.countCards("h") / 2 && ui.selected.cards.length >= 2) return 0;
									const isbasic = lib.card[type];
									let add = 0;
									if (!ui.selected.cards.some((i) => get[isbasic ? "name" : "type2"](i, target) == type)) add += 3;
									if (ui.selected.cards.length < 2) add += 3;
									return get.value(card, target) - get.value(card, player) + add;
								}).set("type", type).set("goon", get.attitude(target, player) > 0).forResult();
								if (bool) {
									if (cards.length > 1) await target.draw();
									const fn = isbasic ? "name" : "type2";
									if (cards.some((card) => get[fn](card, player) == type)) {
										const card = get.cardPile((cardx) => get[fn](cardx, target) != type);
										if (card) await target.gain(card, "gain2");
									}
									await game.delayx();
								} else {
									const refuseInfo = lib.skill.twkaizeng.refuseInfo.slice();
									if (get.attitude(target, player) < 0) refuseInfo.push("没门");
									target.chat(refuseInfo.randomGet());
								}
							},
							ai: { result: { target: 1 } }
						};
					},
					prompt: () => "请选择一名有【慨赠】的角色"
				},
				ai: {
					order: 10,
					result: { player(player) {
						if (game.hasPlayer((current) => current != player && current.hasSkill("twkaizeng") && current.countCards("h") && get.attitude(player, current) > 0)) return 1;
						return 0;
					} }
				}
			},
			want_backup: {},
			used: { charlotte: true }
		},
		ai: { threaten: 3 }
	},
	twyangming: {
		audio: 2,
		trigger: { player: "phaseUseEnd" },
		getNum: (event, player) => player.getHistory("useCard", (evt) => evt.getParent("phaseUse") == event).map((evt) => get.type2(evt.card)).toUniqued().length,
		frequent: true,
		filter(event, player) {
			return get.info("twyangming").getNum(event, player);
		},
		async content(event, trigger, player) {
			const num = get.info(event.name).getNum(trigger, player);
			await player.draw(num);
			player.addTempSkill(event.name + "_limit");
			player.addMark(event.name + "_limit", num, false);
			game.log(player, "本回合的手牌上限", "#g+" + num);
		},
		subSkill: { limit: {
			charlotte: true,
			onremove: true,
			mod: { maxHandcard(player, num) {
				return num + player.countMark("twyangming_limit");
			} },
			intro: { content: "本回合手牌上限+#" }
		} }
	},
	twbingde: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("he") && player.getStorage("twbingde_clear").length < 4;
		},
		onChooseToUse(event) {
			if (event.type == "phase" && !game.online) {
				const map = {};
				event.player.getHistory("useCard", (evt) => {
					const evtx = evt.getParent("phaseUse"), suit = get.suit(evt.card);
					if (!lib.suit.includes(suit)) return;
					if (evtx != event.getParent("phaseUse")) return;
					if (typeof map[suit] != "number") map[suit] = 0;
					map[suit]++;
				});
				event.set("twbingde_map", map);
			}
		},
		chooseButton: {
			dialog(event, player) {
				let str = get.translation("twbingde_info"), str2 = "";
				if (event.twbingde_map) {
					str2 = "<div class=\"text center\">本回合使用牌对应花色数：</div>";
					str2 += "<div class=\"text center\">";
					for (const suit of lib.suit) str2 += get.translation(suit) + "：" + get.cnNumber(event.twbingde_map[suit] || 0) + "张；";
					str2 = str2.slice(0, str2.length - 1) + "</div>";
				}
				return ui.create.dialog("###秉德###" + str, str2);
			},
			chooseControl(event, player) {
				const list = lib.suit.slice();
				list.removeArray(player.getStorage("twbingde_clear"));
				list.push("cancel2");
				return list;
			},
			check(event, player) {
				const map = event.twbingde_map;
				const suit = lib.suit.filter((suit) => !player.getStorage("twbingde_clear").includes(suit) && player.hasCard((card) => get.suit(card) == suit, "he")).sort((a, b) => {
					return map[b] - map[a];
				})[0];
				if (map[suit] == 0) return "cancel2";
				return suit;
			},
			backup(result, player) {
				return {
					audio: "twbingde",
					filterCard: lib.filter.cardDiscardable,
					position: "he",
					suit: result.control,
					check(card) {
						const suit = lib.skill.twbingde_backup.suit;
						if (get.suit(card) == suit) return 10 - get.value(card);
						return 6 - get.value(card);
					},
					async content(event, trigger, player) {
						const { suit } = get.info(event.name);
						let num = 0;
						player.popup(suit + 2);
						game.log(player, "选择了", "#y" + suit + 2);
						player.addTempSkill("twbingde_clear", "phaseUseAfter");
						player.markAuto("twbingde_clear", [suit]);
						player.getHistory("useCard", (evt) => {
							var evtx = evt.getParent("phaseUse"), suitx = get.suit(evt.card);
							if (!evtx || evtx != event.getParent("phaseUse") || suit != suitx) return false;
							num++;
						});
						if (num > 0) await player.draw(num);
						if (get.suit(event.cards[0], player) == suit && player.getStat("skill").twbingde) {
							delete player.getStat("skill").twbingde;
							game.log(player, "重置了", "#g【秉德】");
						}
					},
					ai: { result: { player: 1 } }
				};
			},
			prompt: () => "秉德：弃置一张牌"
		},
		ai: {
			order: 2,
			result: { player: 1 }
		},
		subSkill: {
			backup: {},
			clear: {
				charlotte: true,
				onremove: true
			}
		}
	},
	twqingtao: {
		audio: 2,
		trigger: { player: ["phaseDrawEnd", "phaseJieshuBegin"] },
		filter(event, player) {
			if (!player.countCards("he")) return false;
			return event.name == "phaseDraw" || !player.hasHistory("custom", (evt) => evt.twqingtao);
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseCard(get.prompt2(event.skill), "he", lib.filter.cardRecastable).set("ai", function(card) {
				if (card.name == "jiu" || get.type(card) != "basic") return 10 - get.value(card);
				return 6 - get.value(card);
			}).forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player.recast(cards);
			if (trigger.name == "phaseDraw") player.getHistory("custom").push({ [event.name]: true });
			if (get.name(cards[0]) == "jiu" || get.type(cards[0], false, player) != "basic") await player.draw();
		}
	},
	twjuntun: {
		audio: 2,
		trigger: {
			global: ["phaseBefore", "dieAfter"],
			player: "enterGame"
		},
		init(player) {
			lib.skill.baonvezhi.change(player, 0);
		},
		derivation: ["twxiongjun", "baonvezhi_faq"],
		group: "twjuntun_extra",
		filter(event, player) {
			return (event.name !== "phase" || game.phaseNumber === 0) && game.hasPlayer((current) => {
				return !current.hasSkill("twxiongjun");
			});
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget({
				prompt: get.prompt(event.skill),
				prompt2: "令一名角色获得〖凶军〗",
				filterTarget: (_card, _player, target) => !target.hasSkill("twxiongjun"),
				ai: (target) => get.attitude(player, target) - 2
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addSkills("twxiongjun");
			if (target !== player) player.addExpose(.25);
		},
		subSkill: { extra: {
			audio: 2,
			trigger: { global: "damageSource" },
			forced: true,
			locked: false,
			filter(event, player) {
				return event.source && event.source.hasSkill("twxiongjun") && event.source !== player;
			},
			logTarget: "source",
			async content(event, trigger, player) {
				lib.skill.baonvezhi.change(player, trigger.num);
			}
		} }
	},
	baonvezhi: {
		audio: 2,
		trigger: {
			player: "damageEnd",
			source: "damageSource"
		},
		silent: true,
		forced: true,
		charlotte: true,
		baonvezhi_max: 5,
		change(player, num) {
			var baonvezhi_max = lib.skill.baonvezhi.baonvezhi_max;
			player.addSkill("baonvezhi");
			var tmp = player.countMark("baonvezhi");
			if (tmp + num > baonvezhi_max) num = baonvezhi_max - tmp;
			else if (tmp + num < 0) num = -tmp;
			if (num === 0) return;
			player[num > 0 ? "addMark" : "removeMark"]("baonvezhi", Math.abs(num), false);
			game.log(player, num >= 0 ? "获得了" : "失去了", get.cnNumber(Math.abs(num)) + "点<span class=\"firetext\">暴虐值</span>");
			player[player.countMark("baonvezhi") > 0 ? "markSkill" : "unmarkSkill"]("baonvezhi");
		},
		filter(event, player) {
			return player.countMark("baonvezhi") < lib.skill.baonvezhi.baonvezhi_max;
		},
		async content(event, trigger, player) {
			lib.skill.baonvezhi.change(player, trigger.num);
		},
		marktext: "暴",
		intro: {
			name: "暴虐值",
			content(storage, player) {
				return get.translation(player) + "的暴虐值为" + (player.storage.baonvezhi || 0);
			}
		}
	},
	baonvezhi_faq: {},
	twxiongjun: {
		init(player) {
			lib.skill.baonvezhi.change(player, 0);
		},
		audio: 2,
		trigger: { source: "damageSource" },
		forced: true,
		usable: 1,
		async content(event, trigger, player) {
			const targets = game.filterPlayer((current) => current.hasSkill("twxiongjun")).sortBySeat();
			player.line(targets, "green");
			game.asyncDraw(targets);
		}
	},
	twxiongxi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		init(player) {
			lib.skill.baonvezhi.change(player, 0);
		},
		filterCard: () => true,
		selectCard() {
			return (lib.skill.baonvezhi.baonvezhi_max || 5) - _status.event.player.countMark("baonvezhi");
		},
		check(card) {
			return 8 - get.value(card);
		},
		position: "he",
		filterTarget(card, player, target) {
			return target != player;
		},
		async content(event, trigger, player) {
			const { target } = event;
			target.damage();
		},
		ai: {
			combo: "twjuntun",
			expose: .25,
			order: 1,
			result: {
				player(player, target) {
					let num = -ui.selected.cards.length;
					if (player.hasSkill("twxiongjun") && !player.storage.counttrigger?.twxiongjun) num += game.countPlayer((current) => {
						if (current.hasSkill("twxiongjun")) return get.sgnAttitude(player, current);
					});
					return num * get.effect(player, { name: "draw" }, player, player);
				},
				target(player, target) {
					return get.damageEffect(target, player, target);
				}
			}
		}
	},
	twxiafeng: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.countMark("baonvezhi") > 0;
		},
		init(player) {
			lib.skill.baonvezhi.change(player, 0);
		},
		async cost(event, trigger, player) {
			const result = await player.chooseButton({
				createDialog: ["黠凤：选择要消耗的暴虐值", [[
					"tw_bn_1",
					"tw_bn_2",
					"tw_bn_3"
				], "vcard"]],
				filterButton: (button) => {
					const link = button.link[2];
					return link[link.length - 1] * 1 <= player.storage.baonvezhi;
				},
				ai: (button) => {
					let num = player.countCards("hs", (card) => get.tag(card, "damage") && game.hasPlayer((current) => get.effect(current, card, player, player) > 0));
					if (num <= 0) return 0;
					if (num >= 3) num = 3;
					if (button.link[2] === `tw_bn_${num}`) return 10;
					return 1;
				}
			}).forResult();
			event.result = {
				bool: result.bool,
				cost_data: result.links
			};
		},
		async content(event, trigger, player) {
			const link = event.cost_data[0][2];
			const num = link[link.length - 1] * 1;
			player.addTempSkill("twxiafeng_effect");
			player.storage.twxiafeng_effect = num;
			lib.skill.baonvezhi.change(player, -num);
		},
		subSkill: { effect: {
			audio: "twxiafeng",
			trigger: { player: "useCard" },
			filter(event, player) {
				return !player.storage.twxiafeng_effect2;
			},
			forced: true,
			async content(event, trigger, player) {
				const count = player.getHistory("useCard", (evt) => evt.getParent("phaseUse").player === player).length;
				if (count === player.storage.twxiafeng_effect) player.storage.twxiafeng_effect2 = true;
				if (count <= player.storage.twxiafeng_effect) {
					trigger.directHit.addArray(game.players);
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						const stat = player.getStat().card;
						const name = trigger.card.name;
						if (typeof stat[name] === "number") stat[name]--;
					}
				}
			},
			onremove(player) {
				delete player.storage.twxiafeng_effect;
				delete player.storage.twxiafeng_effect2;
			},
			mod: {
				targetInRange(card, player, target, now) {
					if (!player.storage.twxiafeng_effect2) return true;
				},
				cardUsableTarget(card, player, target) {
					if (!player.storage.twxiafeng_effect2) return true;
				},
				maxHandcard(player, num) {
					return num + (player.storage.twxiafeng_effect || 0);
				}
			}
		} },
		ai: { combo: "twjuntun" }
	},
	twjichou: {
		audio: 3,
		enable: "chooseToUse",
		group: ["twjichou_ban", "twjichou_give"],
		filter(event, player) {
			if (player.hasSkill("twjichou_used") && player.hasSkill("twjichou_given")) return false;
			if (!player.hasSkill("twjichou_used")) {
				var record = player.getStorage("twjichou");
				for (var i of lib.inpile) if (get.type(i) == "trick" && !record.includes(i) && event.filterCard({
					name: i,
					isCard: true
				}, player, event)) return true;
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				var dialog = ui.create.dialog("急筹");
				if (!player.hasSkill("twjichou_used") && !player.hasSkill("twjichou_given") && event.type == "phase" && player.countCards("h", (card) => {
					return player.getStorage("twjichou").includes(get.name(card));
				})) {
					dialog._chosenOpt = [];
					var table = document.createElement("div");
					table.classList.add("add-setting");
					table.style.margin = "0";
					table.style.width = "100%";
					table.style.position = "relative";
					var list = ["视为使用牌", "交出锦囊牌"];
					for (var i of list) {
						var td = ui.create.div(".shadowed.reduce_radius.pointerdiv.tdnode");
						td.innerHTML = "<span>" + i + "</span>";
						td.link = i;
						if (i == list[0]) {
							td.classList.add("bluebg");
							dialog._chosenOpt.add(td);
						}
						td.addEventListener(lib.config.touchscreen ? "touchend" : "click", function() {
							if (_status.dragged) return;
							if (_status.clicked) return;
							if (_status.justdragged) return;
							_status.tempNoButton = true;
							_status.clicked = true;
							setTimeout(function() {
								_status.tempNoButton = false;
							}, 500);
							if (this.link == "交出锦囊牌") game.uncheck();
							var current = this.parentNode.querySelector(".bluebg");
							if (current) {
								current.classList.remove("bluebg");
								dialog._chosenOpt.remove(current);
							}
							dialog._chosenOpt.add(this);
							this.classList.add("bluebg");
							game.check();
						});
						table.appendChild(td);
						dialog.buttons.add(td);
					}
					dialog.content.appendChild(table);
				}
				var list = [], record = player.getStorage("twjichou");
				for (var name of lib.inpile) if (get.type(name) == "trick" && !record.includes(name) && event.filterCard({
					name,
					isCard: true
				}, player, event)) list.push([
					"锦囊",
					"",
					name
				]);
				dialog.add([list, "vcard"]);
				return dialog;
			},
			filter(button) {
				if (_status.event.dialog) {
					var opts = _status.event.dialog._chosenOpt;
					if (opts && opts.length && opts[0].link == "交出锦囊牌" && typeof button.link != typeof opts[0].link) return false;
					return true;
				}
				return false;
			},
			select() {
				if (_status.event.dialog) {
					var opts = _status.event.dialog._chosenOpt;
					return opts && opts.length && opts[0].link == "交出锦囊牌" ? 0 : 1;
				}
				return 0;
			},
			check(button) {
				if (_status.event.getParent().type != "phase") return 1;
				var player = _status.event.player;
				if ([
					"wugu",
					"zhulu_card",
					"yiyi",
					"lulitongxin",
					"lianjunshengyan",
					"diaohulishan"
				].includes(button.link[2])) return .1;
				return player.getUseValue({ name: button.link[2] });
			},
			backup(links, player) {
				var isUse = links.length == 1;
				var backup = get.copy(lib.skill["twjichou_" + (isUse ? "use" : "give")]);
				if (isUse) backup.viewAs = {
					name: links[0][2],
					isCard: true
				};
				return backup;
			},
			prompt(links, player) {
				return "急筹：" + (links.length == 1 ? "视为使用" + get.translation(links[0][2]) : "选择要交出的牌和要交给的目标");
			}
		},
		hiddenCard(player, name) {
			if (player.hasSkill("twjichou_used")) return false;
			return get.type(name) == "trick" && !player.getStorage("twjichou").includes(name);
		},
		marktext: "筹",
		intro: {
			markcount(storage, player) {
				if (storage && storage.length) return storage.length;
				return 0;
			},
			content: "已记录牌名：$"
		},
		ai: {
			order: 1,
			result: { player(player) {
				if (_status.event.dying) return get.attitude(player, _status.event.dying);
				return 1;
			} }
		},
		subSkill: {
			backup: {},
			used: { charlotte: true },
			given: { charlotte: true },
			ban: {
				trigger: { global: "useCard1" },
				filter(event, player) {
					return player.getStorage("twjichou").includes(event.card.name);
				},
				forced: true,
				locked: false,
				silent: true,
				async content(event, trigger, player) {
					trigger.directHit.add(player);
				},
				mod: {
					cardEnabled(card, player) {
						if (player.getStorage("twjichou").includes(card.name) && (get.position(card) == "h" || card.cards && card.cards.some((i) => get.position(i) == "h"))) return false;
					},
					cardSavable(card, player) {
						if (player.getStorage("twjichou").includes(card.name) && (get.position(card) == "h" || card.cards && card.cards.some((i) => get.position(i) == "h"))) return false;
					},
					aiValue(player, card) {
						if (get.type(card) != "trick" || _status.twjichou_give_aiCheck) return;
						if (!player.getFriends().length && player.getStorage("twjichou").includes(get.name(card))) return 0;
					},
					aiUseful() {
						return lib.skill.twjichou_ban.mod.aiValue.apply(this, arguments);
					}
				}
			},
			use: {
				filterCard: () => false,
				selectCard: -1,
				audio: "twjichou",
				popname: true,
				onuse(links, player) {
					player.markAuto("twjichou", [links.card.name]);
					player.syncStorage("twjichou");
					player.addTempSkill("twjichou_used");
				}
			},
			give: {
				audio: "twjichou",
				enable: "phaseUse",
				filter(event, player) {
					return player.hasSkill("twjichou_used") && !player.hasSkill("twjichou_given") && player.countCards("h", (i) => player.getStorage("twjichou").includes(get.name(i)));
				},
				filterTarget(card, player, target) {
					return target != player;
				},
				filterCard(card, player) {
					return player.getStorage("twjichou").includes(get.name(card));
				},
				check(card) {
					_status.twjichou_give_aiCheck = true;
					var val = get.value(card);
					delete _status.twjichou_give_aiCheck;
					return val;
				},
				prompt: () => "选择要交出的牌和要交给的目标",
				selectCard: [1, 1e400],
				discard: false,
				lose: false,
				delay: false,
				allowChooseAll: true,
				async content(event, trigger, player) {
					const { target, cards } = event;
					player.give(cards, target);
					player.addTempSkill("twjichou_given", "phaseUseAfter");
				},
				ai: {
					order: .9,
					result: { target(player, target) {
						if (target.hasSkillTag("nogain")) return 0;
						if (target.hasJudge("lebu")) return 0;
						return target.getCards("h", (card) => player.getStorage("twjichou").includes(get.name(card))).reduce((p, c) => p + (target.getUseValue(c) || 1), 0);
					} }
				}
			}
		}
	},
	twjilun: {
		audio: 2,
		trigger: { player: "damageEnd" },
		async cost(event, trigger, player) {
			const num = Math.min(Math.max(1, player.getStorage("twjichou").length), 5);
			const list = player.getStorage("twjichou").filter((name) => !player.getStorage(event.skill).includes(name)).map((name) => [
				"锦囊",
				"",
				name
			]);
			if (list.length) {
				const result = await player.chooseButton([
					`###${get.prompt(event.skill)}###摸${get.cnNumber(num)}张牌或者视为使用一张牌`,
					[[[num, `摸${get.cnNumber(num)}张牌`]], "tdnodes"],
					[list, "vcard"]
				]).set("filterButton", (button) => {
					const { player, numx } = get.event();
					const { link } = button;
					if (!Array.isArray(link)) return true;
					return player.hasUseTarget({
						name: link[2],
						nature: link[3]
					});
				}).set("ai", (button) => {
					const { player, numx } = get.event();
					const { link } = button;
					const val = numx > 3 ? Math.min(1.5, 1 + (numx - 3) * .1) : 1;
					if (Array.isArray(link)) {
						if (player.getUseValue({
							name: link[2],
							nature: link[3]
						}) > 4 * val) return 1;
					}
					if (typeof link == "number") return 1;
					return 0;
				}).set("numx", num).forResult();
				event.result = {
					bool: result?.bool,
					cost_data: result?.links
				};
			} else {
				event.result = await player.chooseBool(get.prompt(event.skill), `摸${get.cnNumber(num)}张牌`).forResult();
				if (event.result?.bool) event.result.cost_data = [num];
			}
		},
		async content(event, trigger, player) {
			const { cost_data: links } = event;
			if (typeof links[0] == "number") await player.draw(links[0]);
			else {
				const card = get.autoViewAs({
					name: links[0][2],
					nature: links[0][3],
					isCard: true
				});
				player.markAuto(event.name, [card.name]);
				await player.chooseUseTarget(card, true);
			}
		},
		marktext: "论",
		intro: { content: "已记录牌名：$" },
		onremove: true,
		ai: {
			maixie: true,
			maixie_defend: true,
			threaten: .7
		}
	},
	twkunsi: {
		audio: 2,
		enable: "phaseUse",
		onremove: true,
		derivation: "twlinglu",
		filter(event, player) {
			return game.hasPlayer((current) => {
				return player.canUse({
					name: "sha",
					isCard: true
				}, current, false) && current !== player && !player.getStorage("twkunsi").includes(current);
			});
		},
		filterTarget(card, player, target) {
			return player.canUse({
				name: "sha",
				isCard: true
			}, target, false) && target !== player && !player.getStorage("twkunsi").includes(target);
		},
		async content(event, trigger, player) {
			const target = event.target;
			player.markAuto("twkunsi", [target]);
			player.storage.twkunsi.sortBySeat();
			player.markSkill("twkunsi");
			const useCard = player.useCard({
				card: {
					name: "sha",
					isCard: true
				},
				targets: [target],
				addCount: false
			});
			useCard.animate = false;
			await useCard;
			if (!player.hasHistory("sourceDamage", (evt) => {
				const card = evt.card;
				if (!card || card.name !== "sha") return false;
				const evtx = evt.getParent("useCard");
				return evtx.card === card && evtx.getParent() === event;
			})) {
				player.line(target);
				target.markAuto("twlinglu", [player]);
				target.addAdditionalSkills("twkunsi_temp", "twlinglu");
				player.markAuto("twkunsi_clear", [target]);
				player.addTempSkill("twkunsi_clear", { player: "phaseBegin" });
			}
		},
		intro: { content: "已对$发动过〖困兕〗" },
		ai: {
			order() {
				return get.order({ name: "sha" }) - .1;
			},
			expose: .2,
			result: { target(player, target) {
				if (target.countCards("h") <= target.hp && !target.mayHaveShan(player, "use") && get.effect(target, {
					name: "sha",
					isCard: true
				}, player, player) > 0) return -1;
				else if (target.countCards("h") > target.hp && target.hp > 2 && target.hasShan()) return 1;
				return 0;
			} }
		},
		subSkill: { clear: {
			forced: true,
			onremove(player, skill) {
				const targets = player.getStorage(skill);
				for (const target of targets) if (target.isIn()) target.removeAdditionalSkill("twkunsi_temp");
			}
		} }
	},
	twlinglu: {
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return game.hasPlayer((current) => current !== player);
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget({
				prompt: get.prompt2(event.skill),
				filterTarget: (card, player, target) => target !== player,
				ai: (target) => {
					const player = _status.event.player;
					const attitude = get.attitude(player, target);
					if (target.countCards("hs") > 4 && target.hp >= 3) return attitude;
					if (player.getStorage("twlinglu").includes(target)) return -2 * attitude;
					return -attitude;
				}
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addTempSkill("twlinglu_order", { player: "phaseAfter" });
			if (!target.storage.twlinglu_settle) target.storage.twlinglu_settle = [];
			target.storage.twlinglu_settle.unshift([player, 1]);
			if (!player.getStorage("twlinglu").includes(target)) return;
			if ((await player.chooseBool({
				prompt: `是否令${get.translation(target)}于〖令戮〗失败时进行两次结算？`,
				ai: () => true
			}).forResult())?.bool) {
				target.storage.twlinglu_settle[0][1]++;
				game.log(target, "于本次强令失败时进行两次结算");
			}
		},
		ai: { expose: .2 },
		subSkill: {
			order: {
				audio: 2,
				trigger: { source: "damageSource" },
				group: "twlinglu_settle",
				silent: true,
				charlotte: true,
				onremove: true,
				mark: true,
				marktext: "令",
				intro: { content(storage, player) {
					return `<li>任务目标：于你下回合结束前造成的伤害不小于2点<br><li>已造成${player.countMark("twlinglu_order")}点伤害`;
				} },
				async content(event, trigger, player) {
					player.addMark("twlinglu_order", trigger.num, false);
				}
			},
			settle: {
				audio: "twlinglu_order",
				trigger: { player: "phaseEnd" },
				charlotte: true,
				silent: true,
				onremove: true,
				filter(event, player) {
					return player.getStorage("twlinglu_settle").length > 0;
				},
				async content(event, trigger, player) {
					while (player.getStorage("twlinglu_settle").length > 0) {
						const settlement = player.getStorage("twlinglu_settle").shift();
						const target = settlement[0];
						const count = settlement[1] || 1;
						if (player.countMark("twlinglu_order") >= 2) {
							game.log(player, "成功完成了", target, "发布的", "#g【令戮】", "强令");
							player.popup("强令成功", "wood");
							await player.draw(2);
							return;
						}
						game.log(player, "未完成", target, "发布的", "#g【令戮】", "强令");
						player.popup("强令失败", "fire");
						for (let i = 0; i < count; i++) await player.loseHp();
						if (player.getStorage("twlinglu_settle").length > 0) await game.delayx();
					}
				}
			}
		}
	},
	twxiongzheng: {
		audio: 2,
		onremove: true,
		trigger: { global: "roundStart" },
		filter(event, player) {
			return game.hasPlayer((target) => !player.getStorage("twxiongzheng").includes(target));
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget(get.prompt(event.skill), "选择一名未选择过的角色，称为“雄争”角色", (card, player, target) => {
				return !player.getStorage("twxiongzheng").includes(target);
			}).set("ai", (target) => {
				var player = _status.event.player, att = get.attitude(player, target);
				if (game.roundNumber <= 1 && player.hasUnknown()) return 0;
				return -att;
			}).forResult();
		},
		async content(event, trigger, player) {
			var target = event.targets[0];
			player.markAuto("twxiongzheng", [target]);
			player.storage.twxiongzheng_target = target;
			player.addTempSkill("twxiongzheng_mark", "roundStart");
			target.addTempSkill("twxiongzheng_threaten", "roundStart");
			await game.delayx();
		},
		subSkill: {
			mark: {
				charlotte: true,
				onremove(player, skill) {
					delete player.storage[skill];
					delete player.storage.twxiongzheng_target;
				},
				intro: { content: "$参与了〖雄争〗的争斗" },
				trigger: { global: "damage" },
				filter(event, player) {
					return event.player == player.storage.twxiongzheng_target && get.itemtype(event.source) == "player";
				},
				direct: true,
				firstDo: true,
				async content(event, trigger, player) {
					player.markAuto("twxiongzheng_mark", [trigger.source]);
				},
				group: "twxiongzheng_effect"
			},
			threaten: {
				charlotte: true,
				mark: true,
				intro: { content: "本轮〖雄争〗目标" },
				ai: { threaten: 10 }
			},
			effect: {
				charlotte: true,
				audio: "twxiongzheng",
				trigger: { global: "roundEnd" },
				filter(event, player) {
					const sha = new lib.element.VCard({
						name: "sha",
						isCard: true
					});
					return game.hasPlayer((target) => player.getStorage("twxiongzheng_mark").includes(target) || player.canUse(sha, target, false));
				},
				async cost(event, trigger, player) {
					const target = player.storage.twxiongzheng_target;
					if (!target) return;
					const sha = new lib.element.VCard({
						name: "sha",
						isCard: true
					});
					const list = game.filterPlayer((target) => player.getStorage("twxiongzheng_mark").includes(target));
					const list2 = game.filterPlayer((target) => !list.includes(target) && player.canUse(sha, target, false));
					let choiceList = [["sha", `视为对任意名本轮未对${get.translation(target)}造成过伤害的角色依次使用一张【杀】`], ["draw", `令任意名本轮对${get.translation(target)}造成过伤害的角色摸两张牌`]];
					if (list2.length) choiceList[0][1] += `（${get.translation(list2)}）`;
					if (list.length) choiceList[1][1] += `（${get.translation(list)}）`;
					const result = await player.chooseButtonTarget({
						createDialog: ["雄争：你可以选择一项", [choiceList, "textbutton"]],
						list2,
						list,
						filterButton(button) {
							const link = button.link;
							const { list, list2 } = get.event();
							if (link == "sha") return list2.length > 0;
							return list.length > 0;
						},
						filterTarget(card, player, target) {
							if (!ui.selected.buttons.length) return false;
							const link = ui.selected.buttons[0].link;
							const { list, list2 } = get.event();
							if (link == "sha") return list2.includes(target);
							return list.includes(target);
						},
						selectTarget: [1, 1e400],
						complexSelect: true,
						ai1(button) {
							const { player, list, list2 } = get.event();
							const link = button.link;
							const eff1 = list2.reduce((acc, target) => {
								const eff = get.effect(target, { name: "sha" }, player, player);
								if (eff > 0) return acc + eff;
								return acc;
							}, 0);
							if (list.reduce((acc, target) => {
								const eff = get.effect(target, { name: "draw" }, player, player);
								if (eff > 0) return acc + eff;
								return acc;
							}, 0) > eff1 && link == "draw") return 2;
							if (eff1 > 0 && link == "sha") return 1;
							return 0;
						},
						ai2(target) {
							const link = ui.selected.buttons[0]?.link, player = get.player();
							get.attitude(player, target);
							if (!link) return 0;
							return get.effect(target, { name: link }, player, player);
						}
					}).forResult();
					event.result = {
						bool: result.bool,
						targets: result.targets,
						cost_data: result.links
					};
				},
				async content(event, trigger, player) {
					const goon = event.cost_data[0] === "sha";
					const targets = event.targets.sortBySeat();
					player.line(targets);
					if (goon) {
						const sha = new lib.element.VCard({
							name: "sha",
							isCard: true
						});
						for (const target of targets) {
							if (!target.isIn() || !player.canUse(sha, target, false)) continue;
							await player.useCard(sha, target, false);
						}
					} else {
						await game.asyncDraw(targets, 2);
						await game.delayx();
					}
				}
			}
		}
	},
	twluannian: {
		audio: 2,
		global: "twluannian_global",
		zhuSkill: true,
		subSkill: { global: {
			audio: "twluannian",
			enable: "phaseUse",
			usable: 1,
			forceaudio: true,
			onChooseToUse(event) {
				if (!game.online) {
					var num = 1;
					game.countPlayer2((current) => {
						var history = current.actionHistory;
						for (var i = history.length - 1; i >= 0; i--) {
							for (var evt of history[i].useSkill) if (evt.skill == "twluannian_global") num++;
							if (history[i].isRound) break;
						}
					});
					event.set("twluannian_num", num);
				}
			},
			filter(event, player) {
				if (!event.twluannian_num) return false;
				return player.group == "qun" && player.countCards("he") >= event.twluannian_num && game.hasPlayer(function(current) {
					var target = current.storage.twxiongzheng_target;
					return target && target.isIn() && current != player && current.hasZhuSkill("twluannian", player);
				});
			},
			filterCard: true,
			position: "he",
			prompt() {
				var player = _status.event.player;
				var num = _status.event.twluannian_num;
				var list = game.filterPlayer(function(current) {
					return current.hasZhuSkill("twluannian", player);
				}).map((i) => i.storage.twxiongzheng_target).sortBySeat();
				return "弃置" + get.cnNumber(num) + "张牌，对" + get.translation(list) + (list.length > 1 ? "中的一人" : "") + "造成1点伤害";
			},
			selectCard() {
				return _status.event.twluannian_num;
			},
			complexSelect: true,
			complexCard: true,
			filterTarget(card, player, target) {
				return game.filterPlayer(function(current) {
					return current.hasZhuSkill("twluannian", player);
				}).map((i) => i.storage.twxiongzheng_target).includes(target);
			},
			selectTarget() {
				return game.filterPlayer(function(current) {
					return current.hasZhuSkill("twluannian", _status.event.player);
				}).map((i) => i.storage.twxiongzheng_target).filter((i) => i && i.isIn()).length > 1 ? 1 : -1;
			},
			check(card) {
				return 6 - get.value(card);
			},
			async content(event, trigger, player) {
				const { target } = event;
				target.damage();
			},
			ai: {
				order: 7,
				result: { target(player, target) {
					return get.damageEffect(target, player, target);
				} },
				expose: .25
			}
		} },
		ai: { combo: "twxiongzheng" }
	},
	twmutao: {
		audio: 2,
		enable: "phaseUse",
		filterTarget(card, player, target) {
			return target.countCards("h") && target !== player;
		},
		usable: 1,
		async content(event, trigger, player) {
			let source = event.target;
			if (!source.getCards("h", { name: "sha" }).length) {
				game.log("但", source, "没有", "#y杀", "！");
				return;
			}
			let togive = source.getNext();
			let gained;
			while (true) {
				let card = source.getCards("h", { name: "sha" }).randomGet();
				if (togive == gained) break;
				if (togive.isIn()) {
					await source.give(card, togive);
					gained = togive;
				}
				let num = togive == source ? 1 : 0;
				if (source.countCards("h", { name: "sha" }) > num) togive = togive.getNext();
				else break;
			}
			source.line(togive);
			let num = togive.countCards("h", { name: "sha" });
			if (num) await togive.damage(Math.min(2, num), source);
		},
		ai: {
			order: 10,
			result: { player(player, target) {
				var numx = target.countCards("h", { name: "sha" }), targetx = target, map = {};
				for (var i = 0; i < numx; i++) {
					targetx = targetx.getNext();
					map[targetx.playerid] ??= 0;
					map[targetx.playerid]++;
				}
				return get.damageEffect(targetx, player, player) * numx * Math.min(2, targetx.countCards("h", { name: "sha" }) + map[targetx.playerid]);
			} }
		}
	},
	twyimou: {
		audio: 2,
		trigger: { global: "damageEnd" },
		filter(event, player) {
			return event.player.isIn() && event.player !== player && get.distance(event.player, player) <= 1;
		},
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		async content(event, trigger, player) {
			const target = trigger.player, name = get.translation(target);
			if (trigger.player != player) player.addExpose(.3);
			let choiceList = [
				`令${name}获得牌堆里的一张【杀】`,
				`令${name}将一张手牌交给另一名角色，然后${name}摸两张牌`,
				`背水！${target != player ? "将所有手牌交给" + name + "，然后" : ""}依次执行以上所有选项`
			];
			let list = ["选项一"];
			if (target.countCards("h") && game.hasPlayer((t) => t !== target)) list.push("选项二");
			else choiceList[1] = "<span style=\"opacity:0.5\">" + choiceList[1] + "</span>";
			if (player.countCards("h") && player !== target) list.push("背水！");
			else choiceList[2] = "<span style=\"opacity:0.5\">" + choiceList[2] + "</span>";
			const { control } = await player.chooseControl(list).set("prompt", "毅谋：请选择一项").set("choiceList", choiceList).set("ai", function() {
				var evt = _status.event.getTrigger(), list = _status.event.list;
				var player = _status.event.player;
				var target = evt.player;
				if ((target.hp >= target.countCards("h") + 2 || target == player) && list.includes("背水！")) return "背水！";
				if (target.countCards("h") && list.includes("选项二")) return "选项二";
				return "选项一";
			}).set("list", list).forResult();
			if (control != "选项二") {
				let card = get.cardPile2(function(card) {
					return card.name == "sha";
				});
				if (card) await target.gain(card, "gain2");
				else game.log("但牌堆里已经没有", "#y杀", "了！");
			}
			if (control != "选项一") {
				if (target.countCards("h") && game.hasPlayer((t) => t !== target)) {
					const result = await target.chooseCardTarget({
						prompt: "将一张手牌交给另一名其他角色并摸两张牌",
						filterCard: true,
						forced: true,
						filterTarget: lib.filter.notMe,
						ai1(card) {
							return 1 / Math.max(.1, get.value(card));
						},
						ai2(target) {
							var player = _status.event.player, att = get.attitude(player, target);
							if (target.hasSkillTag("nogain")) att /= 9;
							return 4 + att;
						}
					}).forResult();
					if (result?.bool && result?.cards?.length && result?.targets?.length) {
						const targetx = result.targets[0];
						target.line(targetx);
						await target.give(result.cards, targetx);
						await target.draw(2);
					}
				}
			}
			if (control == "背水！" && player != target && player.countCards("h")) await player.give(player.getCards("h"), target);
		},
		ai: { threaten: 2.5 }
	},
	twzhuidu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(function(current) {
				return current != player && current.isDamaged();
			});
		},
		filterTarget(card, player, target) {
			if (player == target) return false;
			return target.isDamaged();
		},
		chooseButton: {
			dialog(event, player) {
				var name = get.translation(event.result.targets[0]);
				var dialog = ui.create.dialog("追妒：选择一项", "hidden");
				dialog.add([[
					["damage", "对" + name + "造成1点伤害"],
					["discard", "弃置" + name + "装备区里的一张牌"],
					["both", "背水！若该角色为女性，弃置一张牌，然后依次执行以上所有选项"]
				], "textbutton"]);
				return dialog;
			},
			filter(button, player) {
				var target = _status.event.getParent().result.targets[0];
				var link = button.link;
				if (link == "damage") return true;
				if (link == "discard") return target.countCards("e");
				return target.hasSex("female") && player.countDiscardableCards(player, "he") > 0;
			},
			check(button) {
				switch (button.link) {
					case "damage": return 10;
					case "discard": return 1;
					case "both": return 15;
				}
			},
			backup(links) {
				return {
					audio: "twzhuidu",
					target: _status.event.result.targets[0],
					choice: links[0],
					filterTarget(card, player, target) {
						return target == lib.skill.twzhuidu_backup.target;
					},
					selectTarget: -1,
					async content(event, trigger, player) {
						const { target, choice } = lib.skill.twzhuidu_backup;
						if (choice != "discard") await target.damage();
						if (choice != "damage") await player.discardPlayerCard(target, "e", true);
						if (choice == "both") await player.chooseToDiscard("he", true);
					}
				};
			},
			prompt(links) {
				var name = get.translation(_status.event.result.targets[0]);
				switch (links[0]) {
					case "damage": return "对" + name + "造成1点伤害";
					case "discard": return "弃置" + name + "装备区里的一张牌";
					case "both": return "背水！弃置一张牌，然后对" + name + "造成1点伤害并弃置其装备区里的一张牌";
				}
			}
		},
		subSkill: { backup: {} },
		ai: {
			order: 7,
			result: { target(player, target) {
				if (target.hasSex("female") && target.countCards("e") && player.countCards("he")) return -2;
				return -1;
			} }
		}
	},
	twshigong: {
		audio: 2,
		trigger: { player: "dying" },
		filter(event, player) {
			const target = _status.currentPhase;
			return player.hp <= 0 && target && target.isIn() && target !== player;
		},
		skillAnimation: true,
		animationColor: "gray",
		limited: true,
		logTarget(event, player) {
			return _status.currentPhase;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const target = _status.currentPhase;
			let result = { bool: false };
			if (target.hp > 0) result = await target.chooseToDiscard({
				position: "h",
				selectCard: target.hp,
				prompt: `${get.translation(player)}对你发动了【示恭】，是否弃置${get.cnNumber(target.hp)}张手牌？`,
				prompt2: "若如此做，其将体力回复至1点；或者点击“取消”加1点体力上限并回复1点体力，摸一张牌，然后其将体力回复至体力上限",
				ai: (card) => {
					if (!_status.event.goon) return 0;
					return 7 - get.value(card);
				}
			}).set("goon", get.attitude(target, player) >= 0).forResult();
			if (result.bool) {
				const num = 1 - player.hp;
				if (num > 0) await player.recover(num);
				return;
			}
			await target.gainMaxHp();
			await target.recover();
			await target.draw();
			const num = player.maxHp - player.hp;
			if (num > 0) await player.recover(num);
		}
	},
	twmibei: {
		audio: "mibei",
		trigger: { player: "useCardAfter" },
		group: ["twmibei_mark", "twmibei_fail"],
		forced: true,
		locked: false,
		direct: true,
		dutySkill: true,
		derivation: "twmouli",
		filter(event, player) {
			var map = {
				basic: 0,
				trick: 0,
				equip: 0
			};
			for (var name of player.getStorage("twmibei")) {
				var type = get.type2(name);
				if (typeof map[type] == "number") map[type]++;
			}
			for (var i in map) if (map[i] < 2) return false;
			return true;
		},
		logAudio: () => "mibei1.mp3",
		skillAnimation: true,
		animationColor: "water",
		async content(event, trigger, player) {
			player.awakenSkill("twmibei");
			game.log(player, "成功完成使命");
			player.addSkills("twmouli");
		},
		intro: { content: "已使用牌名：$" },
		subSkill: {
			mark: {
				trigger: { player: "useCard1" },
				filter(event, player) {
					return !player.getStorage("twmibei").includes(event.card.name);
				},
				charlotte: true,
				forced: true,
				silent: true,
				dutySkill: true,
				async content(event, trigger, player) {
					player.markAuto("twmibei", [trigger.card.name]);
				}
			},
			fail: {
				audio: "mibei2.mp3",
				trigger: { player: "phaseUseEnd" },
				forced: true,
				filter(event, player) {
					return !player.getHistory("useCard").length;
				},
				async content(event, trigger, player) {
					game.log(player, "使命失败");
					delete player.storage.twmibei;
					player.addTempSkill("twmibei_less");
					player.addMark("twmibei_less", 1, false);
				}
			},
			less: {
				charlotte: true,
				marktext: "缚",
				intro: { content: "本回合手牌上限-#" },
				mod: { maxHandcard(player, num) {
					return num - player.countMark("twmibei_less");
				} }
			}
		}
	},
	twxingqi: {
		audio: "xingqi",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			var num = 0;
			game.countPlayer(function(current) {
				num += current.countCards("ej");
			});
			return num > player.hp;
		},
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.recover();
			if (!player.awakenedSkills.includes("twmibei")) {
				const list = [
					"basic",
					"equip",
					"trick"
				];
				const cards = [];
				for (const type of list) {
					const card = get.cardPile2((card) => {
						return get.type(card) === type;
					});
					if (card) cards.push(card);
				}
				if (cards.length) player.gain({
					cards,
					animate: "gain2"
				});
			} else player.addSkill("twxingqi_range");
		},
		subSkill: { range: {
			charlotte: true,
			mark: true,
			marktext: "启",
			mod: { targetInRange: () => true },
			intro: { content: "使用牌无距离限制" }
		} }
	},
	twmouli: {
		audio: "mouli",
		enable: "chooseToUse",
		filter(event, player) {
			if (event.type == "wuxie") return false;
			if (player.hasSkill("twmouli_used")) return false;
			if (!Array.isArray(event.twmouli)) return false;
			for (var card of event.twmouli) if (event.filterCard(card, player, event)) return true;
			return false;
		},
		onChooseToUse(event) {
			if (game.online || !event.player.hasSkill("twmouli")) return;
			var cards = [];
			for (var i = 0; i < ui.cardPile.childNodes.length; i++) {
				var card = ui.cardPile.childNodes[i];
				if (get.type(card, null, false) == "basic") cards.push(card);
			}
			event.set("twmouli", cards);
		},
		chooseButton: {
			dialog(event, player) {
				var dialog = ui.create.dialog("谋立", "hidden");
				if (event.twmouli && event.twmouli.length) dialog.add(event.twmouli);
				else dialog.addText("牌堆里没有基本牌");
				return dialog;
			},
			filter(button, player) {
				var evt = _status.event.getParent(), card = button.link;
				if (evt && evt.filterCard) return evt.filterCard(card, player, evt);
				return false;
			},
			check(button) {
				var player = _status.event.player, card = button.link;
				if (_status.event.type != "phase") return 1;
				if (_status.event.dying) return get.attitude(player, _status.event.dying);
				if (card.name == "jiu") return player.getUseValue(card);
				return player.getUseValue(card) / 4;
			},
			backup(links, player) {
				return {
					audio: "mouli",
					filterCard: () => false,
					selectCard: -1,
					viewAs: {
						name: links[0].name,
						isCard: true,
						cards: [links[0]]
					},
					popname: true,
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("twmouli");
						player.addTempSkill("twmouli_used");
						var name = event.result.card.name;
						event.result.cards = event.result.card.cards;
						event.result.card = get.autoViewAs(event.result.cards[0]);
						event.result.card.name = name;
						var next = game.createEvent("twmouli_update");
						event.next.remove(next);
						event.getParent().after.push(next);
						next.setContent(async (event, trigger, player) => {
							game.updateRoundNumber();
						});
					}
				};
			},
			prompt(links, player) {
				return "使用牌堆中的" + get.translation(links);
			}
		},
		hiddenCard(player, name) {
			return get.type(name) == "basic" && !player.getStat("skill").twmouli;
		},
		subSkill: { used: { charlotte: true } },
		ai: {
			effect: { target(card, player, target, effect) {
				if (get.tag(card, "respondShan")) return .7;
				if (get.tag(card, "respondSha")) return .7;
			} },
			order: 11,
			respondSha: true,
			respondShan: true,
			fireAttack: true,
			skillTagFilter(player, tag, arg) {
				if (arg == "respond") return false;
				var list = [];
				for (var i = 0; i < ui.cardPile.childNodes.length; i++) {
					var card = ui.cardPile.childNodes[i];
					if (get.type(card, null, false) == "basic" && !list.includes(card.name)) list.push(card.name);
				}
				if (tag == "respondSha") return list.includes("sha");
				if (tag == "respondShan") return list.includes("shan");
				return !player.getStat("skill").twmouli;
			},
			result: { player(player) {
				if (_status.event.dying) return get.attitude(player, _status.event.dying);
				return 1;
			} }
		}
	},
	twqirang: {
		audio: "qirang",
		trigger: { player: "equipEnd" },
		frequent: true,
		async content(event, trigger, player) {
			const card = get.cardPile((card) => get.type2(card) === "trick");
			if (card) {
				await player.gain({
					cards: [card],
					animate: "gain2",
					gaintag: ["twqirang"]
				});
				player.addTempSkill("twqirang_use");
				player.addTempSkill("twqirang_clear", [
					"phaseZhunbeiAfter",
					"phaseDrawAfter",
					"phaseUseAfter",
					"phaseDiscardAfter",
					"phaseJieshuAfter",
					"phaseAfter"
				]);
			}
		},
		ai: { effect: { target(card, player, target, current) {
			if (get.type(card) === "equip" && !get.cardtag(card, "gifts")) return [1, 3];
		} } },
		subSkill: {
			clear: {
				charlotte: true,
				onremove(player) {
					player.removeGaintag("twqirang");
				}
			},
			use: {
				audio: "qirang",
				trigger: { player: "useCard2" },
				forced: true,
				filter(event, player) {
					if (get.type2(event.card) !== "trick") return false;
					return player.hasHistory("lose", (evt) => {
						if ((evt.relatedEvent || evt.getParent()) !== event) return false;
						return Object.values(evt.gaintag_map).some((gaintags) => gaintags.includes("twqirang"));
					});
				},
				async content(event, trigger, player) {
					game.log(trigger.card, "不可被响应");
					trigger.directHit.addArray(game.players);
					const info = get.info(trigger.card);
					if (info.allowMultiple === false || !trigger.targets) return;
					if (!info.multitarget && !game.hasPlayer((current) => !trigger.targets.includes(current) && lib.filter.targetEnabled2(trigger.card, player, current))) return;
					const targetResult = await player.chooseTarget({
						prompt: get.prompt("twqirang"),
						prompt2: `为${get.translation(trigger.card)}增加或减少一个目标`,
						filterTarget: (card, player, target) => {
							if (trigger.targets.includes(target)) return true;
							return lib.filter.targetEnabled2(trigger.card, player, target);
						},
						ai: (target) => get.effect(target, trigger.card, player, player) * (trigger.targets.includes(target) ? -1 : 1)
					}).forResult();
					if (!targetResult.bool) return;
					if (!event.isMine() && !event.isOnline()) await game.delayx();
					event.targets = targetResult.targets;
					player.line(event.targets);
					if (trigger.targets.includes(event.targets[0])) trigger.targets.removeArray(event.targets);
					else trigger.targets.addArray(event.targets);
				},
				mod: { targetInRange(card, player, target) {
					if (!card.cards) return;
					for (const i of card.cards) if (i.hasGaintag("twqirang")) return true;
				} }
			}
		}
	},
	twyuhua: {
		audio: "yuhua",
		frequent: true,
		trigger: {
			player: "loseAfter",
			global: [
				"equipAfter",
				"addJudgeAfter",
				"gainAfter",
				"loseAsyncAfter",
				"addToExpansionAfter"
			]
		},
		filter(event, player) {
			if (player == _status.currentPhase) return false;
			if (event.name == "gain" && player == event.player) return false;
			var evt = event.getl(player);
			if (!evt || !evt.cards2 || !evt.cards2.length) return false;
			for (var i of evt.cards2) if (get.type(i, null, player) != "basic") return true;
			return false;
		},
		async content(event, trigger, player) {
			let num = 0, evt = trigger.getl(player);
			for (let i of evt.cards2) if (get.type(i, null, player) != "basic" && num < 5) num++;
			await player.chooseToGuanxing(num);
			if ((await player.chooseBool("羽化：是否摸" + get.cnNumber(num) + "张牌？").set("frequentSkill", "twyuhua").forResult()).bool) await player.draw(num);
		},
		mod: {
			ignoredHandcard(card, player) {
				if (get.type(card) != "basic") return true;
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && get.type(card) != "basic") return false;
			}
		}
	},
	twxingluan: {
		audio: "xinfu_xingluan",
		trigger: { player: "phaseJieshuBegin" },
		frequent: true,
		async content(event, trigger, player) {
			const cards = game.cardsGotoOrdering(get.cards(6)).cards;
			const videoId = lib.status.videoId++;
			game.broadcastAll((player, id, cards) => {
				const str = player === game.me && !_status.auto ? "兴乱：选择分配一种类别的牌" : "兴乱";
				const dialog = ui.create.dialog(str, cards);
				dialog.videoId = id;
			}, player, videoId, cards);
			const startTime = get.utc();
			game.addVideo("showCards", player, ["兴乱", get.cardsInfo(cards)]);
			game.addVideo("delay", null, 2);
			const typeList = [
				"basic",
				"trick",
				"equip"
			].filter((type) => cards.some((card) => get.type2(card) === type));
			const friendlyPlayers = game.filterPlayer((i) => get.attitude(_status.event.player, i) > 0).sort((a, b) => {
				if (a === player) {
					if (a.hp < b.hp) return 1;
					return -1;
				}
				if (b === player) {
					if (b.hp < a.hp) return -1;
					return 1;
				}
				return b.hp - a.hp;
			});
			const enemyPlayers = game.filterPlayer((i) => get.attitude(_status.event.player, i) < 0).sort((a, b) => a.hp - b.hp);
			const types = typeList.map((type) => {
				let num = 0;
				for (const card of cards) if (get.type2(card) === type) num++;
				return [type, num];
			}).sort((a, b) => b[1] - a[1]);
			const tempCache = {
				max: -1e400,
				tars: []
			};
			for (const [typeName, typeCount] of types) {
				let friendlyScore;
				let targets = [];
				if (enemyPlayers.length * 3 >= typeCount) {
					let enemyScore = -typeCount;
					for (let index = 0; index < enemyPlayers.length && index < typeCount; index++) {
						enemyScore += 10 / (2 + enemyPlayers[index].hp);
						targets.push(enemyPlayers[index]);
					}
					if (enemyScore > tempCache.max) {
						tempCache.type = typeName;
						tempCache.max = enemyScore;
						tempCache.tars = targets.slice(0);
						delete tempCache.more;
					}
				}
				if (friendlyPlayers.length * 3 >= typeCount) {
					targets = [];
					friendlyScore = typeCount - 10 / (2 + friendlyPlayers[0].hp);
					let remaining = typeCount - Math.max(3, typeCount);
					if (remaining) {
						if (friendlyPlayers.length < 3) {
							targets.push(friendlyPlayers[1]);
							if (remaining >= 3) friendlyScore -= 10 / (2 + friendlyPlayers[1].hp);
						} else {
							if (player !== friendlyPlayers[0]) {
								targets.push(player);
								remaining -= Math.max(2, remaining);
							}
							if (remaining) targets.addArray(friendlyPlayers.filter((current) => friendlyPlayers[0] !== current && player !== current).sort((a, b) => get.attitude(_status.event.player, b) - get.attitude(_status.event.player, a)).slice(remaining < 3 ? -1 : -2));
						}
					}
					if (friendlyScore > tempCache.max) {
						tempCache.type = typeName;
						tempCache.max = friendlyScore;
						tempCache.more = friendlyPlayers[0];
						tempCache.tars = targets.slice(0);
					}
				}
			}
			const controlResult = await player.chooseControl({
				controls: typeList,
				ai: (event) => event.type
			}).set("type", tempCache.type).forResult();
			game.broadcastAll("closeDialog", videoId);
			const cardsToGive = cards.filter((card) => controlResult.control === get.type2(card));
			const time = 1e3 - (get.utc() - startTime);
			if (time > 0) await game.delay(0, time);
			player.$gain2(cardsToGive, false);
			await game.delayx();
			if (_status.connectMode) game.broadcastAll(() => {
				_status.noclearcountdown = true;
			});
			const givenMap = {};
			let num = 0;
			while (cardsToGive.length) {
				let cardResult;
				if (cardsToGive.length === 1) cardResult = {
					links: cardsToGive.slice(0),
					bool: true
				};
				else cardResult = await player.chooseCardButton({
					prompt: "兴乱：请选择要分配的牌",
					forced: true,
					cards: cardsToGive,
					select: [1, Math.min(3, cardsToGive.length)],
					ai: (button) => ui.selected.buttons.length === 0 ? get.buttonValue(button) : 0
				}).forResult();
				if (!cardResult.bool) continue;
				const selectedCards = cardResult.links;
				const targetResult = await player.chooseTarget({
					prompt: `选择获得${get.translation(selectedCards)}的角色`,
					forced: cardsToGive.length === 1,
					filterTarget: (card, player, target) => (givenMap[target.playerid] || []).length + selectedCards.length <= 3,
					ai: (target) => {
						const targets = _status.event.targets;
						const attitude = get.attitude(_status.event.player, target);
						if (!targets.length) return attitude * _status.event.value;
						return targets.includes(target) ? Math.max(1, attitude * _status.event.value) : 0;
					}
				}).set("value", selectedCards.reduce((sum, card) => sum + get.value(card, player, "raw"), 0)).set("more", tempCache.more).set("targets", (() => {
					const unusedTargets = [];
					const usedTargets = [];
					if (tempCache.more && (givenMap[tempCache.more.playerid] || []).length + selectedCards.length <= 3) return [tempCache.more];
					for (const current of tempCache.tars) {
						const givenCount = (givenMap[current.playerid] || []).length;
						if (givenCount + selectedCards.length > 3) continue;
						if (givenCount) usedTargets.push(current);
						else unusedTargets.push(current);
					}
					return unusedTargets.length ? unusedTargets : usedTargets;
				})()).forResult();
				if (!targetResult.bool) continue;
				cardsToGive.removeArray(selectedCards);
				if (targetResult.targets.length) {
					const id = targetResult.targets[0].playerid;
					if (!givenMap[id]) givenMap[id] = [];
					givenMap[id].addArray(selectedCards);
				}
			}
			if (_status.connectMode) game.broadcastAll(() => {
				delete _status.noclearcountdown;
				game.stopCountChoose();
			});
			const gainList = [];
			for (const [id, givenCards] of Object.entries(givenMap)) {
				const source = (_status.connectMode ? lib.playerOL : game.playerMap)[id];
				if (player === source) num += givenCards.length;
				player.line(source, "green");
				game.log(source, "获得了", givenCards);
				gainList.push([source, givenCards]);
			}
			await game.loseAsync({
				gain_list: gainList,
				giver: player,
				animate: "gain2"
			}).setContent("gaincardMultiple");
			const loseHpList = [];
			for (const [id, givenCards] of Object.entries(givenMap)) {
				const source = (_status.connectMode ? lib.playerOL : game.playerMap)[id];
				if (givenCards.length >= num) loseHpList.push(source);
			}
			loseHpList.sortBySeat();
			player.line(loseHpList);
			for (const target of loseHpList) await target.loseHp();
		}
	},
	twboming: {
		audio: "boming",
		enable: "phaseUse",
		usable: 2,
		filter(event, player) {
			return player.countCards("he");
		},
		filterCard: true,
		position: "he",
		filterTarget: lib.filter.notMe,
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const { target, cards } = event;
			player.give(cards, target);
		},
		check(card) {
			return 5 - get.value(card);
		},
		ai: {
			order: 10,
			result: { target(player, target) {
				if (!ui.selected.cards.length) return 0;
				var card = ui.selected.cards[0];
				if (get.attitude(player, target) < 0 && player.hasSkill("twejian")) {
					var dam = get.damageEffect(target, player, target);
					if (dam > 0) return dam;
					var type = get.type2(card, target), ts = target.getCards("he", function(card) {
						return get.type(card) == type;
					});
					if (ts.length) {
						var val = get.value(ts, target);
						if (val > get.value(card)) return -Math.max(1, val);
						return 0;
					}
				}
				return get.value(card, target) / 1.5;
			} }
		},
		group: "twboming_draw",
		subSkill: { draw: {
			audio: "boming",
			trigger: { player: "phaseJieshuBegin" },
			forced: true,
			locked: false,
			filter(event, player) {
				var num = 0;
				for (var target of game.filterPlayer((i) => i != player)) {
					target.getHistory("gain", (evt) => num += evt.cards.length);
					if (num > 1) return true;
				}
				return false;
			},
			async content(event, trigger, player) {
				player.draw(2);
			}
		} }
	},
	twejian: {
		audio: "ejian",
		trigger: { global: ["gainAfter", "loseAsyncAfter"] },
		filter(event, player) {
			if (event.name === "gain") {
				const cards = event.getg(event.player);
				if (!cards.length) return false;
				const lostCards = event.getl(player).cards2;
				for (const card of lostCards) if (cards.includes(card) && event.player.hasCards("he", (current) => current !== card && get.type2(current) === get.type2(card))) return true;
				return false;
			}
			if (event.type !== "gain") return false;
			const cards = event.getl(player).cards2;
			if (!cards.length) return false;
			return game.hasPlayer((current) => {
				if (current === player) return false;
				const gainedCards = event.getg(current);
				for (const card of gainedCards) if (cards.includes(card) && current.hasCards("he", (currentCard) => currentCard !== card && get.type2(currentCard) === get.type2(card))) return true;
				return false;
			});
		},
		logTarget(event, player) {
			if (event.name === "gain") return event.player;
			const cards = event.getl(player).cards2;
			return game.filterPlayer((current) => {
				if (current === player) return false;
				const gainedCards = event.getg(current);
				for (const card of gainedCards) if (cards.includes(card) && current.hasCards("he", (currentCard) => currentCard !== card && get.type2(currentCard) === get.type2(card))) return true;
				return false;
			});
		},
		direct: true,
		async content(event, trigger, player) {
			let targets;
			if (trigger.name === "gain") targets = [trigger.player];
			else {
				const cards = trigger.getl(player).cards2;
				targets = game.filterPlayer((current) => {
					if (current === player) return false;
					const gainedCards = trigger.getg(current);
					for (const card of gainedCards) if (cards.includes(card) && current.hasCards("he", (currentCard) => currentCard !== card && get.type2(currentCard) === get.type2(card))) return true;
					return false;
				});
			}
			for (const target of targets) {
				if (!(await player.chooseBool({
					prompt: get.prompt("twejian", target),
					prompt2: "当其他角色得到你的牌后，若其有其他与此牌类型相同的牌，你可以令其选择一项：1.受到你造成的1点伤害；2.弃置这些牌",
					ai: () => get.attitude(player, target) < 0
				}).forResult())?.bool) continue;
				player.logSkill("twejian", target);
				const gainedCards = trigger.getg(target);
				const cardTypes = [];
				for (const card of gainedCards) cardTypes.add(get.type(card, "trick", target));
				if ((await target.chooseControl({
					controls: ["选项一", "选项二"],
					prompt: "恶荐：请选择一项",
					choiceList: ["受到1点伤害", `弃置所有除${get.translation(gainedCards)}外的${get.translation(cardTypes)}牌`],
					ai: () => {
						const player = _status.event.player;
						const types = _status.event.cardTypes;
						const cards = player.getCards("he", (card) => types.includes(get.type2(card)));
						if (cards.length === 1) return "选项二";
						if (cards.length >= 2) {
							for (const card of cards) if (get.tag(card, "save")) return "选项一";
						}
						if (player.hp === 1) return "选项二";
						for (const card of cards) if (get.value(card) >= 8) return "选项一";
						if (cards.length > 2 && player.hp > 2) return "选项一";
						if (cards.length > 3) return "选项一";
						return "选项二";
					}
				}).set("cardTypes", cardTypes).forResult()).control === "选项一") {
					await target.damage();
					continue;
				}
				const cards = target.getCards("he", (card) => cardTypes.includes(get.type2(card)) && !gainedCards.includes(card));
				await target.discard({ cards });
			}
		},
		ai: { expose: .3 }
	},
	twxuhe: {
		audio: "retishen",
		trigger: { player: "shaMiss" },
		check(event, player) {
			return get.attitude(player, event.target) < 0;
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const target = trigger.target;
			if ((await target.chooseControl({
				choiceList: [`受到${get.translation(player)}对你造成的1点伤害`, `令${get.translation(player)}使用的下一张牌对你造成的伤害+2`],
				ai: () => {
					const target = _status.event.player;
					const player = _status.event.getParent().player;
					if (target.hp <= 3 && target.hp > 1 && player.countCards("hs", (card) => get.tag(card, "damage") && player.canUse(card, target)) > 0) return 0;
					return 1;
				}
			}).forResult()).index === 0) {
				player.line(target, "fire");
				await target.damage();
			} else {
				target.line(player, "fire");
				player.storage.twxuhe_damage = target;
				trigger.getParent().twxuhe = true;
				player.addTempSkill("twxuhe_damage");
			}
		},
		subSkill: { damage: {
			charlotte: true,
			onremove: true,
			mark: true,
			intro: { content: "本回合使用的下一张牌对$造成伤害时，此伤害+2" },
			trigger: {
				source: "damageBegin1",
				player: "useCardAfter"
			},
			direct: true,
			filter(event, player) {
				if (event.name === "useCard") return !event.twxuhe;
				if (!event.card) return false;
				const evt = event.getParent(2);
				const history = player.getHistory("useCard");
				return evt.name === "useCard" && history[history.indexOf(evt) - 1].twxuhe;
			},
			async content(event, trigger, player) {
				if (trigger.name !== "useCard") trigger.num += 2;
				player.removeSkill("twxuhe_damage");
			}
		} }
	},
	twjiexun: {
		intro: { content: "已发动#次" },
		audio: "jiexun",
		trigger: { player: "phaseJieshuBegin" },
		onremove: true,
		derivation: ["twfunanx", "twjiexunx"],
		async cost(event, trigger, player) {
			const suits = {};
			for (const current of game.filterPlayer()) for (const card of current.iterableGetCards("ej")) {
				if (typeof suits[get.suit(card)] !== "number") suits[get.suit(card)] = 0;
				suits[get.suit(card)]++;
			}
			const choices = lib.suit.slice();
			choices.push("cancel2");
			const suitDescription = lib.suit.map((suit) => `${get.translation(suit)}：${get.cnNumber(suits[suit] || 0)}张`).join("；");
			const controlResult = await player.chooseControl({
				controls: choices,
				prompt: `${get.prompt(event.skill)}（已发动过${get.cnNumber(player.countMark("twjiexun"))}次）`,
				prompt2: `${get.skillInfoTranslation("twjiexun", player, false)}<br>${suitDescription}`,
				ai: (event, player) => {
					const map = {};
					for (const current of game.filterPlayer()) for (const card of current.iterableGetCards("ej")) {
						if (typeof map[get.suit(card)] !== "number") map[get.suit(card)] = 0;
						map[get.suit(card)]++;
					}
					for (const suit of Object.keys(map)) map[suit] = Math.abs(map[suit]);
					const hasFriend = game.hasPlayer((current) => get.attitude(player, current) > 0 && player !== current);
					const sortedSuits = lib.suit.slice().sort((a, b) => (hasFriend ? 1 : -1) * ((map[b] || 0) - (map[a] || 0)));
					if (hasFriend && map[sortedSuits[0]] > 0 || !hasFriend || player.hasMark("twjiexun")) return sortedSuits[0];
					return "cancel2";
				}
			}).forResult();
			if (controlResult.control === "cancel2") {
				event.result = { bool: false };
				return;
			}
			const suit = controlResult.control;
			const drawCount = game.countPlayer((current) => current.countCards("ej", { suit }));
			const discardCount = player.countMark("twjiexun");
			let targetPrompt = `令一名其他角色摸${get.cnNumber(drawCount)}张牌`;
			if (discardCount) targetPrompt += `，然后弃置${get.cnNumber(discardCount)}张牌`;
			const effect = drawCount >= discardCount && drawCount > 0 ? 1 : -1;
			const targetResult = await player.chooseTarget({
				prompt: "请选择【诫训】的目标",
				prompt2: targetPrompt,
				filterTarget: lib.filter.notMe,
				ai: (target) => {
					const attitude = get.attitude(player, target);
					return effect * get.sgn(attitude) + attitude / 114514;
				}
			}).forResult();
			event.result = {
				bool: targetResult.bool,
				targets: targetResult.targets,
				cost_data: {
					suit,
					drawCount,
					discardCount
				}
			};
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const { suit, drawCount, discardCount } = event.cost_data;
			if (player.hasMark("twjiexun") || drawCount) player.addExpose(.2);
			player.popup(suit);
			game.log(player, "选择了", `#y${get.translation(suit)}`);
			player.addMark("twjiexun", 1, false);
			if (drawCount) await target.draw(drawCount);
			if (!discardCount) return;
			const discardResult = await target.chooseToDiscard({
				selectCard: discardCount,
				forced: true,
				position: "he"
			}).forResult();
			if (!(discardResult?.cards?.length > 0 && discardResult.autochoose && discardResult.cards.length === discardResult.rawcards?.length) || player.hasSkill("funan_jiexun")) return;
			if ((await player.chooseControl({
				choiceList: [`摸${get.cnNumber(discardCount)}张牌，将【诫训】的发动次数归零`, "修改【复难】和【诫训】"],
				ai: (event) => event.choice,
				prompt: "诫训：选择一项",
				choice: discardCount >= 4 ? 0 : discardCount <= 1 ? 1 : [0, 1].randomGet()
			}).forResult()).index === 0) {
				const drawEvent = player.draw(discardCount);
				player.removeMark("twjiexun", player.countMark("twjiexun"), false);
				game.log(player, "归零了", "#g【诫训】", "的发动次数");
				await drawEvent;
			} else {
				game.log(player, "修改了", "#g【复难】", "和", "#g【诫训】");
				player.addSkill("funan_jiexun");
			}
		}
	},
	twxingzhui: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		mahouSkill: true,
		filter(event, player) {
			return !player.hasSkill("twxingzhui_mahou");
		},
		async content(event, trigger, player) {
			await player.loseHp();
			const result = await player.chooseControl({
				controls: [
					"1回合",
					"2回合",
					"3回合"
				],
				prompt: "请选择施法时长",
				ai: () => 2
			}).forResult();
			player.storage.twxingzhui_mahou = [result.index + 1, result.index + 1];
			player.addTempSkill("twxingzhui_mahou", { player: "die" });
		},
		ai: {
			order: 2,
			result: { player(player, target) {
				if (!player.hasFriend()) return 0;
				if (player.hp > 1) return 1;
				return 0;
			} }
		},
		subSkill: { mahou: {
			trigger: { global: "phaseEnd" },
			forced: true,
			popup: false,
			charlotte: true,
			async content(event, trigger, player) {
				const list = player.storage.twxingzhui_mahou;
				list[1]--;
				if (list[1] !== 0) {
					game.log(player, "的", "#g星坠", "魔法剩余", `#g${list[1]}回合`);
					player.markSkill("twxingzhui_mahou");
					return;
				}
				game.log(player, "的", "#g星坠", "魔法生效");
				player.logSkill("twxingzhui");
				const num = list[0];
				event.num = num;
				const cards = get.cards(num * 2);
				await game.cardsGotoOrdering(cards);
				await player.showCards(cards, `${get.translation(player)}发动了【星坠】`);
				player.removeSkill("twxingzhui_mahou");
				const cards2 = cards.filter((card) => get.color(card, false) === "black");
				if (!cards2.length) return;
				event.cards2 = cards2;
				let prompt2 = `令一名其他角色获得其中的黑色牌（${get.translation(cards2)}）`;
				if (cards2.length >= num) prompt2 += `，然后对其造成${get.cnNumber(num)}点伤害`;
				const result = await player.chooseTarget({
					prompt: "请选择〖星坠〗的目标",
					prompt2,
					filterTarget: lib.filter.notMe,
					ai: (target) => {
						const player = _status.event.player;
						const parent = _status.event.getParent();
						if (parent.cards2.length >= parent.num) return get.damageEffect(target, player, player, "thunder");
						return get.attitude(player, target);
					}
				}).forResult();
				if (!result.bool) return;
				const target = result.targets[0];
				player.line(target);
				await target.gain({
					cards: cards2,
					animate: "gain2"
				});
				if (cards2.length >= num) await target.damage({
					num,
					nature: "thunder"
				});
			},
			mark: true,
			onremove: true,
			marktext: "♗",
			intro: {
				name: "施法：星坠",
				markcount(storage) {
					if (storage) return storage[1];
					return 0;
				},
				content(storage) {
					if (storage) return `经过${storage[1]}个“回合结束时”后，亮出牌堆顶的${get.cnNumber(storage[0] * 2)}张牌并执行后续效果`;
					return "未指定施法效果";
				}
			}
		} }
	},
	twjuchen: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return game.hasPlayer((current) => current !== player && current.countCards("h") > player.countCards("h")) && game.hasPlayer((current) => current !== player && current.hp > player.hp);
		},
		logTarget(event, player) {
			return game.players.sortBySeat(player);
		},
		async content(event, trigger, player) {
			event.num = 0;
			event.cards = [];
			event.targets = game.players.sortBySeat(player);
			for (const target of event.targets) {
				if (target.hasCards("he")) {
					const result = await target.chooseToDiscard({
						position: "he",
						forced: true
					}).forResult();
					if (result.bool && Array.isArray(result.cards)) event.cards.addArray(result.cards);
				}
				event.num++;
			}
			await game.delayx();
			const cards = event.cards.filter((i) => get.position(i, true) === "d" && get.color(i, false) === "red");
			if (cards.length) await player.gain({
				cards,
				animate: "gain2"
			});
		}
	},
	twjiekuang: {
		audio: 2,
		trigger: { global: "useCardToTargeted" },
		filter(event, player) {
			if (!event.target || event.targets.length > 1) return false;
			if (_status.dying.length) return false;
			if (player == event.player) return false;
			if (event.target.hp >= player.hp) return false;
			if (!["basic", "trick"].includes(get.type(event.card))) return false;
			return true;
		},
		usable: 1,
		async cost(event, trigger, player) {
			const { target } = trigger;
			const { control } = await player.chooseControl("失去体力", "减体力上限", "cancel2").set("prompt", get.prompt2(event.name.slice(0, -5), target)).set("ai", () => {
				if (_status.event.aisave) {
					if (player.isDamaged()) return "减体力上限";
					return "失去体力";
				}
				return "cancel2";
			}).set("aisave", (() => {
				var save = false;
				if (get.attitude(player, trigger.target) > 2) {
					if (trigger.card.name == "sha") {
						if (player.countCards("h", "shan") || player.getEquip(2) || trigger.target.hp == 1 || player.hp > trigger.target.hp + 1) {
							if (!trigger.target.countCards("h", "shan") || trigger.target.countCards("h") < player.countCards("h")) save = true;
						}
					} else if (trigger.card.name == "juedou" && trigger.target.hp == 1) save = true;
					else if (trigger.card.name == "shunshou" && get.attitude(player, trigger.player) < 0 && get.attitude(trigger.player, trigger.target) < 0) save = true;
				}
				return save;
			})()).forResult();
			event.result = {
				bool: control != "cancel2",
				targets: [target],
				cost_data: control
			};
		},
		async content(event, trigger, player) {
			await player[event.cost_data == "失去体力" ? "loseHp" : "loseMaxHp"]();
			player.addTempSkill("twjiekuang_after");
			const evt = trigger.getParent();
			evt.twjiekuang = true;
			evt.targets.remove(trigger.target);
			evt.triggeredTargets4.remove(trigger.target);
			evt.targets.push(player);
			trigger.untrigger();
			await game.delayx();
			trigger.player.line(player);
		},
		subSkill: { after: {
			charlotte: true,
			trigger: { global: "useCardAfter" },
			filter(event, player) {
				return event.twjiekuang;
			},
			forced: true,
			popup: false,
			async content(event, trigger, player) {
				player.removeSkill(event.name);
				const card = get.autoViewAs({
					name: trigger.card.name,
					nature: trigger.card.nature,
					isCard: true
				});
				if (!game.countPlayer2((current) => current.hasHistory("damage", (evt) => evt.card == trigger.card)) && player.canUse(card, trigger.player)) await player.useCard(card, trigger.player);
			}
		} }
	},
	twneirao: {
		audio: 2,
		derivation: "twluanlve",
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "gray",
		filter(event, player) {
			return Math.max(0, player.hp) + player.maxHp <= 9;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.removeSkills("twjiekuang");
			const handCards = player.getCards("he");
			const num = handCards.length;
			const cards = [];
			const discardEvent = player.discard({ cards: handCards });
			for (let i = 0; i < num; i++) {
				const card = get.cardPile((card) => card.name === "sha" && !cards.includes(card));
				if (card) cards.push(card);
			}
			await discardEvent;
			if (cards.length) await player.gain({
				cards,
				animate: "gain2"
			});
			await player.addSkills("twluanlve");
		}
	},
	twluanlve: {
		audio: 2,
		enable: "phaseUse",
		onremove: true,
		locked: false,
		viewAs: {
			name: "shunshou",
			storage: { twluanlve: true }
		},
		viewAsFilter(player) {
			return player.isPhaseUsing() && player.countCards("hs", { name: "sha" }) >= player.countMark("twluanlve");
		},
		filterCard(card, player) {
			if (player.countMark("twluanlve") == 0) return false;
			return card.name == "sha";
		},
		selectCard() {
			var player = _status.event.player;
			if (player.countMark("twluanlve") == 0) return -1;
			return player.countMark("twluanlve");
		},
		onChooseToUse(event) {
			if (!game.online && event.type == "phase") {
				var targets = [];
				game.countPlayer2((current) => {
					var history = current.getHistory("useCard");
					if (!history.length) return false;
					for (var evt of history) if (evt.card && evt.card.name == "shunshou" && evt.getParent("phaseUse") === event.getParent("phaseUse")) targets.addArray(evt.targets);
				});
				event.set("twluanlve_ban", targets);
			}
		},
		position: "hs",
		log: false,
		group: ["twluanlve_directHit"],
		async precontent(event, trigger, player) {
			player.logSkill("twluanlve");
			player.addMark("twluanlve", 1, false);
		},
		ai: { order() {
			return get.order({ name: "shunshou" }) + 1;
		} },
		mod: { playerEnabled(card, player, target) {
			if (!_status.event.twluanlve_ban || !Array.isArray(_status.event.twluanlve_ban)) return;
			if (player.isPhaseUsing() && card.name == "shunshou" && card.storage && card.storage.twluanlve && _status.event.twluanlve_ban.includes(target)) return false;
		} },
		subSkill: { directHit: {
			trigger: { player: "useCard" },
			filter(event, player) {
				return event.card.name == "shunshou";
			},
			direct: true,
			async content(event, trigger, player) {
				trigger.directHit.addArray(game.players);
				game.log(trigger.card, "不可被响应");
			},
			ai: {
				directHit_ai: true,
				skillTagFilter(player, tag, arg) {
					return arg && arg.card && arg.card.name == "shunshou";
				}
			}
		} }
	},
	twqingkou: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer((current) => player.canUse("juedou", current, false));
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget({
				prompt: get.prompt(event.skill),
				prompt2: "视为对一名其他角色使用一张【决斗】",
				filterTarget: (card, player, target) => player.canUse("juedou", target, false),
				ai: (target) => get.effect(target, { name: "juedou" }, player, player)
			}).forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			player.addTempSkill("twqingkou_after");
			await player.useCard({
				card: {
					name: "juedou",
					isCard: true,
					storage: { twqingkou: true }
				},
				targets: [target],
				addCount: false
			});
		},
		subSkill: { after: {
			trigger: { global: "useCardAfter" },
			filter(event, player) {
				return event.card.storage && event.card.storage.twqingkou;
			},
			charlotte: true,
			direct: true,
			async content(event, trigger, player) {
				const targets = game.filterPlayer((current) => {
					return current.hasHistory("sourceDamage", (evt) => {
						return evt.card === trigger.card;
					});
				}).sortBySeat();
				for (const target of targets) {
					target.draw();
					if (target === player) {
						player.skip("phaseJudge");
						game.log(player, "跳过了", "#y判定阶段");
						player.skip("phaseDiscard");
						game.log(player, "跳过了", "#y弃牌阶段");
					}
				}
			}
		} }
	},
	twdingzhen: {
		audio: 2,
		trigger: { global: "roundStart" },
		filter(event, player) {
			return game.hasPlayer(function(current) {
				return get.distance(player, current) <= player.getHp();
			});
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget({
				prompt: get.prompt2(event.skill),
				selectTarget: [1, 1e400],
				filterTarget(card, player, target) {
					return get.distance(player, target) <= player.getHp();
				},
				ai(target) {
					const player = get.player();
					if (target == player) return 0;
					return Math.max(-get.attitude(player, target), 1);
				}
			}).forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			await game.doAsyncInOrder(targets, async (target) => {
				if ((await target.chooseToDiscard({
					position: "h",
					filterCard(card, player) {
						return get.name(card) == "sha";
					},
					prompt: "定镇：弃置一张【杀】，或本轮你于回合内使用的第一张牌不能指定" + get.translation(player) + "为目标",
					ai(card) {
						if (_status.event.goon) return 1;
						return 0;
					}
				}).set("goon", get.attitude(target, player) < 0 && player.countCards("hs") <= 3 && target.countCards("hs", (card) => {
					return target.hasValueTarget(card);
				}) > 1).forResult()).bool) target.addExpose(.1);
				else {
					target.addSkill(`${event.name}_target`);
					target.markAuto(`${event.name}_target`, [player]);
				}
			});
		},
		subSkill: { target: {
			charlotte: true,
			onremove: true,
			mark: true,
			silent: true,
			trigger: { global: "roundStart" },
			firstDo: true,
			async content(event, trigger, player) {
				player.removeSkill(event.name);
			},
			intro: {
				markcount: () => 0,
				content: "回合内使用的第一张牌不能指定$为目标"
			},
			mod: { playerEnabled(card, player, target) {
				if (_status.currentPhase == player && !player.countUsed() && player.getStorage("twdingzhen_target").includes(target)) return false;
			} }
		} }
	},
	twyouye: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return event.player != player && !event.player.hasHistory("sourceDamage", (evt) => evt.player == player) && player.getExpansions("twyouye").length < 5;
		},
		forced: true,
		group: "twyouye_give",
		async content(event, trigger, player) {
			await player.addToExpansion({
				cards: get.cards(1, true),
				animate: "gain2",
				gaintag: [event.name]
			});
		},
		marktext: "蓄",
		intro: {
			name: "蓄(攸业)",
			content: "expansion",
			markcount: "expansion"
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) player.loseToDiscardpile(cards);
		},
		subSkill: { give: {
			audio: "twyouye",
			trigger: {
				source: "damageSource",
				player: "damageEnd"
			},
			filter(event, player) {
				return player.getExpansions("twyouye").length;
			},
			forced: true,
			async content(event, trigger, player) {
				let boolx = _status.currentPhase?.isIn();
				const cards = player.getExpansions("twyouye");
				if (_status.connectMode) game.broadcastAll(function() {
					_status.noclearcountdown = true;
				});
				const given_map = /* @__PURE__ */ new Map();
				while (cards.length > 0) {
					const result = cards.length > 1 ? await player.chooseButtonTarget({
						createDialog: [`攸业：请选择要分配的牌${boolx ? `（至少分给${get.translation(_status.currentPhase)}一张）` : ""}`, cards],
						selectButton: [1, 1e400],
						forced: true,
						filterTarget(card, player, target) {
							if (!get.event().boolx) return true;
							return target == _status.currentPhase;
						},
						ai1(button) {
							if (!get.event().boolx) return get.value(button.link);
							if (get.attitude(get.player(), _status.currentPhase) <= 0) {
								if (ui.selected.buttons.length) return 0;
								return -get.value(button.link);
							}
							return get.value(button.link);
						},
						canHidden: true,
						ai2(target) {
							const { player, boolx } = get.event();
							if (!boolx) return 1;
							const card = ui.selected.buttons[0].link;
							if (card) return get.value(card, target) * get.attitude(player, target);
							return 1;
						}
					}).set("allowChooseAll", true).set("boolx", boolx).forResult() : await player.chooseTarget(`攸业：令一名角色获得${get.translation(cards)}`, (card, player, target) => {
						if (!get.event().boolx) return true;
						return target == _status.currentPhase;
					}, true).set("ai", (target) => {
						const { player, enemy } = get.event();
						const att = get.attitude(player, target);
						if (enemy) return -att;
						else if (att > 0) return att / (1 + target.countCards("h"));
						else return att / 100;
					}).set("enemy", get.value(cards[0], player, "raw") < 0).forResult();
					if (result?.bool) {
						let links;
						if (!result.links?.length) links = cards.slice();
						else links = result.links;
						cards.removeArray(links);
						const [target] = result.targets;
						if (target == _status.currentPhase) boolx = false;
						if (!given_map.has(target)) given_map.set(target, links);
						else given_map.get(target).addArray(links);
					} else break;
				}
				if (_status.connectMode) game.broadcastAll(() => {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
				if (given_map.size) await game.loseAsync({
					gain_list: Array.from(given_map),
					player,
					cards: Object.values(given_map).slice().flat(),
					giver: player,
					animate: "gain2"
				}).setContent("gaincardMultiple");
			}
		} }
	},
	twweipo: {
		audio: "mjweipo",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer((current) => current.hasCards("he"));
		},
		filterTarget(card, player, target) {
			return target.hasCards("he");
		},
		async content(event, trigger, player) {
			const { target } = event;
			await target.chooseToDiscard({
				position: "he",
				forced: true
			});
			const list = ["binglinchengxiax"];
			list.addArray(get.zhinangs());
			const result = await player.chooseButton({
				createDialog: ["危迫：令其获得一张智囊牌或【兵临城下】", [list, "vcard"]],
				forced: true,
				ai: (button) => _status.event.getParent().target.getUseValue({ name: button.link[2] })
			}).forResult();
			if (!result.bool) return;
			const name = result.links[0][2];
			let card = false;
			game.log(player, "选择了", `#y${get.translation(name)}`);
			if (name === "binglinchengxiax") {
				if (!_status.binglinchengxiax) {
					_status.binglinchengxiax = [
						["spade", 7],
						["club", 7],
						["club", 13]
					];
					game.broadcastAll(() => {
						lib.inpile.add("binglinchengxiax");
					});
				}
				if (_status.binglinchengxiax.length) {
					const info = _status.binglinchengxiax.randomRemove();
					card = game.createCard2("binglinchengxiax", info[0], info[1]);
				}
			}
			if (!card) card = get.cardPile(name);
			if (card) await target.gain({
				cards: [card],
				animate: "gain2"
			});
		},
		ai: {
			order: 7.1,
			result: { target(player, target) {
				if (target === player) return player.hasCards("he") ? 10 : .01;
				return (target.countCards("he") + .5) * Math.sqrt(Math.max(1, target.hp));
			} }
		}
	},
	twmouzhi: {
		audio: "mjmouzhi",
		intro: { content: "上次受到伤害的颜色：$" },
		trigger: { player: "damageBegin4" },
		forced: true,
		group: "twmouzhi_mark",
		filter(event, player) {
			if (!event.card || get.color(event.card) == "none") return false;
			var all = player.getAllHistory("damage");
			if (!all.length) return false;
			return all[all.length - 1].card && get.color(all[all.length - 1].card) == get.color(event.card);
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: { effect: { target: (card, player, target) => {
			if (typeof card === "object" && get.tag(card, "damage")) {
				let color = get.color(card);
				if (color === "none") return;
				let all = target.getAllHistory("damage");
				if (!all.length || !all[all.length - 1].card) return;
				if (get.color(all[all.length - 1].card) === color) return "zeroplayertarget";
			}
		} } },
		subSkill: { mark: {
			trigger: { player: "damage" },
			silent: true,
			firstDo: true,
			async content(event, trigger, player) {
				if (!trigger.card || get.color(trigger.card) === "none") player.unmarkSkill("twmouzhi");
				else {
					player.markSkill("twmouzhi");
					player.storage.twmouzhi = get.color(trigger.card);
					game.broadcastAll((player, color) => {
						if (player.marks.twmouzhi) player.marks.twmouzhi.firstChild.innerHTML = `<font color=${color}>谋</font>`;
						player.storage.twmouzhi = color;
					}, player, player.storage.twmouzhi);
				}
			}
		} }
	},
	twshangyi: {
		audio: "spshangyi",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("he") && game.hasPlayer(function(current) {
				return current != player && current.countCards("h");
			});
		},
		filterTarget(card, player, target) {
			return target != player && target.countCards("h");
		},
		filterCard: true,
		position: "he",
		async content(event, trigger, player) {
			const { target } = event;
			await target.viewHandcards(player);
			var chooseButton;
			if (player.countCards("h")) chooseButton = player.chooseButton([1, 2], [
				"###尚义###<div class=\"text center\">选择" + get.translation(target) + "的一张手牌以弃置，或选择你与其的各一张牌以交换</div>",
				"<div class=\"text center\">" + get.translation(target) + "的手牌</div>",
				target.getCards("h"),
				"<div class=\"text center\">你的手牌</div>",
				player.getCards("h")
			], true);
			else chooseButton = player.chooseButton([
				"###尚义###<div class=\"text center\">弃置" + get.translation(target) + "的一张手牌</div>",
				"<div class=\"text center\">" + get.translation(target) + "的手牌</div>",
				target.getCards("h")
			], true);
			chooseButton.set("target", target);
			chooseButton.set("ai", function(button) {
				var player = _status.event.player, owner = get.owner(button.link), color = get.color(button.link, owner), value = get.value(button.link, owner);
				if (player.countCards("h")) {
					if (!ui.selected.buttons.length) {
						if (player.countCards("h", function(card) {
							return get.color(card, player) == "red" && get.value(card) < 6;
						}) && color == "red" && value > 7) return value * 3;
						return value;
					} else {
						if (get.value(ui.selected.buttons[0].link) < 4) return 0;
						return 4 + (get.color(ui.selected.buttons[0].link, get.owner(ui.selected.buttons[0].link)) == "red" ? 3 : 1) - value;
					}
				} else {
					if (color == "black") return value * 1.5;
					return value;
				}
			});
			chooseButton.set("filterButton", function(button) {
				if (get.itemtype(button.link) != "card") return false;
				if (!ui.selected.buttons.length && get.owner(button.link) != _status.event.target) return false;
				if (ui.selected.buttons.length && get.owner(ui.selected.buttons[0].link) == get.owner(button.link)) return false;
				return true;
			});
			const result = await chooseButton.forResult();
			if (result.bool) {
				if (result.links.length == 1) {
					const cards = (await target.modedDiscard(result.links, player).forResult()).cards;
					if (get.color(cards[0], target) === "black") await player.draw();
				} else {
					var links = result.links.slice();
					if (get.owner(links[0]) != player) links.reverse();
					var card1 = links[0], card2 = links[1];
					await player.swapHandcards(target, [card1], [card2]);
					if (get.color(card1, player) === "red" && get.color(card2, target) === "red") await player.draw();
				}
			}
		},
		ai: {
			order: 10,
			result: { target: -1 }
		}
	},
	twxiangyu: {
		group: "twxiangyu_lose",
		audio: "zniaoxiang",
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card.name == "sha" && get.distance(player, event.player) < player.getAttackRange();
		},
		forced: true,
		logTarget: "target",
		init(player) {
			var target = _status.currentPhase;
			if (!target || !target != player) return;
			if (!player.getStorage("twxiangyu_range").length) {
				var targets = game.filterPlayer((current) => {
					return current.getHistory("lose").length;
				});
				if (targets.length) {
					player.addTempSkill("twxiangyu_range");
					player.markAuto("twxiangyu_range", targets);
				}
			}
		},
		async content(event, trigger, player) {
			const id = trigger.target.playerid;
			const map = trigger.getParent().customArgs;
			if (!map[id]) map[id] = {};
			if (typeof map[id].shanRequired === "number") map[id].shanRequired++;
			else map[id].shanRequired = 2;
		},
		mod: { attackRange(player, num) {
			return num + Math.min(5, player.getStorage("twxiangyu_range").length);
		} },
		subSkill: {
			lose: {
				trigger: { global: [
					"loseAfter",
					"equipAfter",
					"addJudgeAfter",
					"gainAfter",
					"loseAsyncAfter",
					"addToExpansionAfter"
				] },
				filter(event, player) {
					return player == _status.currentPhase && game.hasPlayer(function(current) {
						if (player.getStorage("twxiangyu_range").includes(current)) return false;
						var evt = event.getl(current);
						return evt && evt.cards2 && evt.cards2.length > 0;
					});
				},
				silent: true,
				charlotte: true,
				async content(event, trigger, player) {
					player.addTempSkill("twxiangyu_range");
					player.markAuto("twxiangyu_range", game.filterPlayer((current) => {
						if (player.getStorage("twxiangyu_range").includes(current)) return false;
						const evt = trigger.getl(current);
						return evt && evt.cards2 && evt.cards2.length > 0;
					}));
					player.syncStorage("twxiangyu_range");
				}
			},
			range: {
				marktext: "羽",
				intro: { content(storage, player) {
					return "攻击范围+" + Math.min(5, storage ? storage.length : 0);
				} },
				charlotte: true,
				onremove: true
			}
		}
	},
	twgyshenxing: {
		audio: "xinshenxing",
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("he") >= Math.min(2, player.countMark("twgyshenxing_used"));
		},
		selectCard() {
			return Math.min(2, _status.event.player.countMark("twgyshenxing_used"));
		},
		prompt() {
			return "弃置" + get.cnNumber(Math.min(2, _status.event.player.countMark("twgyshenxing_used"))) + "张牌并摸一张牌";
		},
		check(card) {
			var num = _status.event.player.countCards("h", { color: get.color(card) });
			if (get.position(card) == "e") num++;
			return (Math.max(4, 7.1 - num) - get.value(card)) / num;
		},
		filterCard: lib.filter.cardDiscardable,
		position: "he",
		async content(event, trigger, player) {
			player.draw();
			player.addTempSkill("twgyshenxing_used", "phaseUseAfter");
			player.addMark("twgyshenxing_used", 1, false);
		},
		ai: {
			order(item, player) {
				if (!player.hasMark("twgyshenxing_used")) return 10;
				return 1;
			},
			result: { player: 1 }
		},
		subSkill: { used: {
			charlotte: true,
			onremove: true,
			marktext: "慎",
			intro: { content: "已发动过#次" }
		} }
	},
	twbingyi: {
		audio: "bingyi_xin_guyong",
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.hasCards("h");
		},
		filterx(event, player) {
			const cards = player.getCards("h");
			if (cards.length === 1) return true;
			let color = get.color(cards[0], player);
			let type = get.type2(cards[0], player);
			for (const card of cards.slice(1)) {
				if (color && get.color(card, player) !== color) color = false;
				if (type && get.type2(card, player) !== type) type = false;
				if (!color && !type) return false;
			}
			return true;
		},
		filtery(event, player) {
			const cards = player.getCards("h");
			if (player.countCards("h") <= 1) return false;
			const color = get.color(cards[0], player);
			const type = get.type2(cards[0], player);
			let colorx = true;
			let typex = true;
			for (const card of cards.slice(1)) {
				if (color && get.color(card, player) !== color) colorx = false;
				if (type && get.type2(card, player) !== type) typex = false;
			}
			return colorx && typex;
		},
		async cost(event, trigger, player) {
			const boolx = lib.skill.twbingyi.filtery(trigger, player);
			let result;
			if (lib.skill.twbingyi.filterx(trigger, player)) result = await player.chooseTarget({
				prompt: get.prompt(event.skill),
				prompt2: `选择至多${get.cnNumber(player.countCards("h"))}名角色，你展示所有手牌，这些角色各摸一张牌${boolx ? "，然后你移去所有“慎”" : ""}`,
				selectTarget: [0, player.countCards("h")],
				ai: (target) => get.attitude(_status.event.player, target)
			}).set("animate", false).forResult();
			else result = await player.chooseBool({
				prompt: get.prompt(event.skill),
				prompt2: "展示所有手牌",
				ai: () => false
			}).forResult();
			event.result = {
				bool: result.bool,
				targets: result.targets,
				cost_data: boolx
			};
		},
		async content(event, trigger, player) {
			await player.showHandcards(`${get.translation(player)}发动了【秉壹】`);
			const targets = event.targets;
			if (targets && targets.length) {
				targets.sortBySeat();
				await game.asyncDraw(targets);
			}
			if (event.cost_data) player.removeMark("twgyshenxing", player.countMark("twgyshenxing"));
		},
		ai: { expose: .1 }
	},
	bingyi_xin_guyong: { audio: 2 },
	twyilie: {
		audio: "duanxie",
		trigger: { player: "phaseUseBegin" },
		async cost(event, trigger, player) {
			const result = await player.chooseControl({
				controls: [
					"选项一",
					"选项二",
					"背水！",
					"cancel2"
				],
				prompt: get.prompt(event.skill),
				choiceList: [
					"本阶段内使用【杀】的次数上限+1",
					"本回合内使用【杀】指定处于连环状态的目标后，或使用【杀】被【闪】抵消时，摸一张牌",
					"背水！失去1点体力并依次执行上述所有选项"
				],
				ai: () => {
					if (player.countCards("hs", (card) => get.name(card) === "sha" && player.hasValueTarget(card)) > player.getCardUsable({ name: "sha" })) return player.hp > 2 ? 2 : 0;
					return 1;
				}
			}).forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: {
					control: result.control,
					index: result.index
				}
			};
		},
		async content(event, trigger, player) {
			const { cost_data: { control, index } } = event;
			game.log(player, "选择了", "#g【毅烈】", "的", `#y${control}`);
			if (index % 2 === 0) player.addTempSkill("twyilie_add", "phaseUseEnd");
			if (index > 0) player.addTempSkill("twyilie_miss");
			if (index === 2) player.loseHp();
		},
		subSkill: {
			add: {
				charlotte: true,
				mod: { cardUsable(card, player, num) {
					if (card.name === "sha") return num + 1;
				} },
				mark: true,
				intro: { content: "本阶段使用【杀】的次数上限+1" }
			},
			miss: {
				charlotte: true,
				audio: "duanxie",
				trigger: { player: ["useCardToTargeted", "shaMiss"] },
				filter(event, player, name) {
					if (name === "useCardToTargeted") return event.card.name === "sha" && event.target.isLinked();
					return true;
				},
				forced: true,
				async content(event, trigger, player) {
					player.draw();
				}
			}
		}
	},
	twfenming: {
		audio: "fenming",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer((target) => target !== player && (target.hasCards("he") || !target.isLinked()));
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget({
				prompt: get.prompt2(event.skill),
				filterTarget: (card, player, target) => target !== player && (target.hasCards("he") || !target.isLinked()),
				ai: (target) => get.damageEffect(target, player, player)
			}).forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			const list = [];
			const choiceList = [
				`令${get.translation(target)}弃置一张牌`,
				`令${get.translation(target)}横置`,
				`背水！横置并依次令${get.translation(target)}执行上述所有选项`
			];
			const canDiscard = target.hasCards("he");
			const canLink = !target.isLinked();
			if (canDiscard) list.push("选项一");
			else choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			if (canLink) list.push("选项二");
			else choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			if (canDiscard && canLink && !player.isLinked()) list.push("背水！");
			else choiceList[2] = `<span style="opacity:0.5">${choiceList[2]}</span>`;
			let control = list[0];
			if (list.length !== 1) control = (await player.chooseControl({
				controls: list,
				choiceList,
				prompt: "奋命：请选择一项",
				ai: () => {
					const controls = _status.event.controls;
					if (controls.includes("背水！")) return "背水！";
					if (controls.includes("选项一")) return "选项一";
					return "选项二";
				}
			}).forResult()).control;
			game.log(player, "选择了", `#y${control}`);
			if (control !== "选项二") await target.chooseToDiscard({
				position: "he",
				forced: true
			});
			if (control !== "选项一" && !target.isLinked()) await target.link(true);
			if (control === "背水！" && !player.isLinked()) await player.link(true);
		}
	},
	twgongji: {
		audio: "gongji",
		enable: "phaseUse",
		usable: 1,
		position: "he",
		filterCard: true,
		locked: false,
		filter(event, player) {
			return player.hasCards("he");
		},
		check(card) {
			const player = _status.event.player;
			const suit = get.suit(card, player);
			let base = 0;
			let added = false;
			let added2 = false;
			let added3;
			if (get.type(card) === "equip" && game.hasPlayer((target) => {
				const att = get.attitude(player, target);
				return att < 0 && target.hasCards("he", (card) => get.value(card) > 5) ? -att : 0;
			})) base += 6;
			let hs = player.getCards("h");
			const muniu = player.getEquip("muniu");
			if (muniu && card !== muniu && muniu.cards) hs = hs.concat(muniu.cards);
			for (const i of hs) {
				if (i === card || get.name(i) !== "sha") continue;
				if (get.suit(i, player) === suit) {
					if (player.hasValueTarget(i, false)) {
						added3 = true;
						base += 5.5;
					}
				} else {
					if (player.hasValueTarget(i, false)) added2 = true;
					if (!added && !player.hasValueTarget(i, null, true) && player.hasValueTarget(i, false, true)) {
						base += 4;
						added = true;
					}
				}
			}
			if (added3 && !added2) base -= 4.5;
			return base - get.value(card);
		},
		async content(event, trigger, player) {
			const cards = event.cards;
			player.addTempSkill("twgongji2");
			player.markAuto("twgongji2", [get.suit(cards[0], player)]);
			if (get.type(cards[0], null, cards[0].original === "h" ? player : false) !== "equip") {
				event.finish();
				return;
			}
			const result = await player.chooseTarget({
				prompt: "是否弃置一名角色的一张牌？",
				filterTarget: (card, player, target) => player !== target && target.hasCards("he"),
				ai: (target) => get.effect(target, { name: "guohe_copy2" }, player, player)
			}).forResult();
			if (result.bool) {
				player.line(result.targets, "green");
				await player.discardPlayerCard({
					target: result.targets[0],
					position: "he",
					forced: true
				});
			}
		},
		mod: { attackRangeBase() {
			return 1e400;
		} },
		ai: {
			order: 4.5,
			result: { player: 1 }
		}
	},
	twgongji2: {
		charlotte: true,
		onremove: true,
		mark: true,
		intro: { content: "使用$花色的杀无任何次数限制" },
		trigger: { player: "useCard1" },
		sourceSkill: "twgongji",
		filter(event, player) {
			return _status.currentPhase === player && event.card.name === "sha" && player.getStorage("twgongji2").includes(get.suit(event.card)) && event.addCount !== false;
		},
		forced: true,
		locked: false,
		popup: false,
		firstDo: true,
		async content(event, trigger, player) {
			trigger.addCount = false;
			if (player.stat[player.stat.length - 1].card.sha > 0) player.stat[player.stat.length - 1].card.sha--;
		},
		mod: {
			cardUsable(card, player) {
				if (card.name !== "sha") return;
				const suit = get.suit(card);
				if (suit === "unsure" || player.getStorage("twgongji2").includes(suit)) return 1e400;
			},
			aiOrder(player, card, num) {
				if (get.name(card) === "sha" && !player.getStorage("twgongji2").includes(get.suit(card))) return num + 1;
			}
		}
	},
	twjiefan: {
		skillAnimation: true,
		animationColor: "wood",
		audio: "jiefan",
		limited: true,
		enable: "phaseUse",
		filterTarget: true,
		async content(event, trigger, player) {
			const { target } = event;
			player.awakenSkill(event.name);
			const players = game.filterPlayer((current) => current !== target && current.inRange(target));
			players.sortBySeat();
			for (const current of players) {
				current.addTempClass("target");
				player.line(current, "green");
				let result = { bool: false };
				if (current.hasCards("he") && target.isIn()) result = await current.chooseToDiscard({
					filterCard: { subtype: "equip1" },
					position: "he",
					prompt: `解烦：弃置一张武器牌，或令${get.translation(target)}摸一张牌`,
					ai: (card) => {
						if (!target.isIn()) return 0;
						return get.attitude(current, target) < 0 ? 7 - get.value(card) : -1;
					}
				}).set("target", target).forResult();
				if (!result.bool && target.isIn()) await target.draw();
			}
			player.addSkill("twjiefan2");
			player.markAuto("twjiefan2", [target]);
		},
		ai: {
			order: 5,
			result: { target(player, target) {
				if (player.hp > 2 && game.phaseNumber < game.players.length * 2) return 0;
				const players = game.filterPlayer();
				let num = 0;
				for (const current of players) if (current !== target && current.inRange(target)) num++;
				return num;
			} }
		}
	},
	twjiefan2: {
		charlotte: true,
		onremove: true,
		trigger: { global: "dying" },
		sourceSkill: "twjiefan",
		filter(event, player) {
			return player.getStorage("twjiefan2").includes(event.player);
		},
		forced: true,
		popup: false,
		async content(event, trigger, player) {
			player.removeSkill("twjiefan2");
			player.restoreSkill("twjiefan");
		}
	},
	jiefan_re_handang: { audio: 2 },
	twshuangren: {
		audio: "shuangren",
		trigger: { player: "phaseUseBegin" },
		filter(event, player, name) {
			if (!player.hasCards("h")) return false;
			if (name === "phaseUseEnd") return !player.hasHistory("sourceDamage", (evt) => {
				return evt.card.name === "sha" && event.getParent("phaseUse") === evt;
			});
			return true;
		},
		direct: true,
		group: "twshuangren_end",
		preHidden: true,
		async content(event, trigger, player) {
			const forced = event.getParent(2).name === "twshuangren_end" && game.hasPlayer((current) => player.canCompare(current));
			const goon = event.triggername !== "phaseUseBegin" || player.hasCards("hs", "sha") && player.hasValueTarget({ name: "sha" });
			const targetResult = await player.chooseTarget({
				prompt: forced ? "双刃：选择一名角色" : get.prompt("twshuangren"),
				prompt2: "与一名角色拼点，若你：赢，你可以视为对至多两名至其的距离不大于1的角色使用一张【杀】；没赢，其可以视为对你使用一张【杀】",
				forced,
				filterTarget: (card, player, target) => player.canCompare(target),
				ai: (target) => {
					if (_status.event.goon) return get.effect(target, { name: "sha" }, _status.event.player);
					return 0;
				}
			}).set("goon", goon).forResult();
			if (!targetResult.bool) return;
			const target = targetResult.targets[0];
			player.logSkill("twshuangren", target);
			if (!player.canCompare(target)) return;
			if ((await player.chooseToCompare(target).forResult()).bool) {
				const shaResult = await player.chooseTarget({
					selectTarget: [1, 2],
					prompt: "请选择【杀】的目标",
					forced: true,
					filterTarget: (card, player, current) => {
						if (!player.canUse("sha", current, false, false)) return false;
						return get.distance(current, target) <= 1;
					},
					ai: (current) => get.effect(current, { name: "sha" }, player, player)
				}).forResult();
				if (!shaResult.bool) return;
				shaResult.targets.sortBySeat();
				for (const current of shaResult.targets) await player.useCard({
					card: {
						name: "sha",
						isCard: true
					},
					targets: [current],
					addCount: false
				});
				return;
			}
			if ((await target.chooseBool({
				prompt: `双刃：是否视为对${get.translation(player)}使用一张杀？`,
				choice: get.effect(player, { name: "sha" }, target, target) > 0
			}).forResult()).bool) await target.useCard({
				card: {
					name: "sha",
					isCard: true
				},
				targets: [player],
				addCount: false
			});
		},
		subSkill: { end: {
			audio: "shuangren",
			trigger: { player: "phaseUseEnd" },
			filter(event, player, name) {
				if (!player.hasCards("h")) return false;
				return !player.hasHistory("useSkill", (evt) => {
					return evt.skill === "twshuangren";
				}) && !player.hasHistory("sourceDamage", (evt) => {
					return evt.card && evt.card.name === "sha";
				});
			},
			direct: true,
			preHidden: true,
			async content(event, trigger, player) {
				const goon = player.hasCard((card) => {
					if (player.needsToDiscard() > 1) return card.number > 10 && get.value(card) <= 5;
					return card.number >= 9 && get.value(card) <= 5 || get.value(card) <= 3;
				});
				if ((await player.chooseToDiscard({
					prompt: get.prompt("twshuangren"),
					prompt2: "弃置一张牌发动〖双刃〗",
					position: "he",
					ai: (card) => {
						if (_status.event.goon) return 5 - get.value(card);
						return 0;
					}
				}).set("goon", goon).setHiddenSkill("twshuangren").set("logSkill", "twshuangren").forResult()).bool) await player.useSkill({ skill: "twshuangren" });
			}
		} }
	},
	twxuanhuo: {
		audio: "xuanhuo",
		trigger: { player: "phaseDrawEnd" },
		filter(event, player) {
			return player.countCards("he") > 1 && game.countPlayer() > 2;
		},
		async cost(event, trigger, player) {
			const targetAi = (target) => {
				if (get.attitude(player, target) <= 0) return 0;
				let num = Math.max(...["sha", "juedou"].map((name) => target.getUseValue({
					name,
					isCard: true
				}, false)));
				if (target.hasSkillTag("nogain")) num /= 4;
				return num;
			};
			const shouldGive = game.hasPlayer((current) => current !== player && targetAi(player, current) > 0);
			event.result = await player.chooseCardTarget({
				prompt: get.prompt2(event.skill),
				filterCard: true,
				selectCard: 2,
				position: "he",
				filterTarget: lib.filter.notMe,
				ai1: (card) => {
					if (!shouldGive) return 0;
					return 7 - get.value(card);
				},
				ai2: targetAi
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.give(event.cards, target);
			if (!game.hasPlayer((current) => current !== player && current !== target)) return;
			const target2 = (await player.chooseTarget({
				prompt: `选择${get.translation(target)}使用【杀】或【决斗】的目标`,
				forced: true,
				filterTarget: (card, player, current) => current !== player && current !== target,
				ai: (current) => {
					return Math.max(...["sha", "juedou"].map((name) => {
						const card = {
							name,
							isCard: true
						};
						if (!target.canUse(card, current, false)) return 0;
						return get.effect(current, card, target, player);
					}));
				}
			}).forResult()).targets[0];
			player.line(target2);
			const vcards = [];
			if (target.canUse({
				name: "sha",
				isCard: true
			}, target2, false)) vcards.push([
				"基本",
				"",
				"sha"
			]);
			if (target.canUse({
				name: "juedou",
				isCard: true
			}, target2, false)) vcards.push([
				"锦囊",
				"",
				"juedou"
			]);
			if (!vcards.length && !target.hasCards("h")) return;
			let choiceIndex;
			if (!vcards.length) choiceIndex = 1;
			else if (!target.hasCards("h")) choiceIndex = 0;
			else choiceIndex = (await target.chooseControl({ choiceList: [`视为对${get.translation(target2)}使用一张【杀】或【决斗】`, `令${get.translation(player)}获得你的两张牌`] }).forResult()).index;
			if (choiceIndex === 1) {
				await player.gainPlayerCard({
					target,
					selectButton: 2,
					position: "he",
					forced: true
				});
				return;
			}
			let selectedVCard;
			if (vcards.length === 1) selectedVCard = vcards[0];
			else {
				const buttonResult = await target.chooseButton({
					createDialog: [`请选择要对${get.translation(target2)}使用的牌`, [vcards, "vcard"]],
					forced: true,
					ai: (button) => get.effect(target2, {
						name: button.link[2],
						isCard: true
					}, target, target)
				}).forResult();
				if (!buttonResult.bool) return;
				selectedVCard = buttonResult.links[0];
			}
			await target.useCard({
				card: {
					name: selectedVCard[2],
					isCard: true
				},
				targets: [target2],
				addCount: false
			});
		},
		ai: { expose: .15 }
	},
	twenyuan: {
		audio: "enyuan",
		group: ["twenyuan1", "twenyuan2"]
	},
	twenyuan1: {
		audio: ["enyuan1.mp3", "enyuan2.mp3"],
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter"
		},
		sourceSkill: "twenyuan",
		filter(event, player, triggername, target) {
			return target?.isIn();
		},
		getIndex(event, player) {
			return game.filterPlayer((current) => {
				if (current == player) return false;
				return event.getl?.(current)?.cards2?.filter((card) => event.getg?.(player)?.includes(card)).length >= 2;
			}).sortBySeat();
		},
		async cost(event, trigger, player) {
			const { indexedData: target } = event;
			const list = ["摸一张牌"];
			let prompt2 = "令" + get.translation(target) + "摸一张牌";
			if ((!target.countCards("h") || !target.countCards("e")) && target.isDamaged()) {
				list.push("回复1点体力");
				prompt2 += "或回复1点体力";
			}
			list.push("cancel2");
			const { control } = await player.chooseControl(list).set("prompt", get.prompt(event.skill, target)).set("prompt2", prompt2).set("ai", () => get.event().choice).set("choice", (() => {
				if (get.attitude(player, target) > 0) {
					if (get.recoverEffect(target, player, player) >= get.effect(target, { name: "draw" }, player, player) && list.includes("回复1点体力")) return "回复1点体力";
					return 0;
				}
				return "cancel2";
			})()).forResult();
			event.result = {
				bool: control !== "cancel2",
				cost_data: control,
				targets: [target]
			};
		},
		async content(event, trigger, player) {
			const { targets: [target], cost_data } = event;
			await target[cost_data == "回复1点体力" ? "recover" : "draw"]();
		}
	},
	twenyuan2: {
		audio: ["enyuan3.mp3", "enyuan4.mp3"],
		inherit: "xinenyuan2",
		sourceSkill: "twenyuan",
		prompt2: (event) => `令${get.translation(event.source)}选择一项：1.失去1点体力；2.交给你一张手牌，若此牌的花色不为♥，你摸一张牌。`,
		async content(event, trigger, player) {
			const result = await trigger.source.chooseToGive(`恩怨：交给${get.translation(player)}一张手牌，或失去1点体力`, "h", player).set("ai", (card) => {
				const { player, target } = get.event();
				if (get.attitude(player, target) > 0) {
					if (get.suit(card) != "heart") return 15 - get.value(card);
					return 11 - get.value(card);
				} else {
					let num = 12 - player.hp * 2;
					if (get.suit(card) != "heart") num -= 2;
					return num - get.value(card);
				}
			}).forResult();
			if (!result?.bool || !result?.cards?.length) await trigger.source.loseHp();
			else if (result?.cards?.length && get.suit(result.cards[0]) !== "heart") await player.draw();
		}
	},
	twqianxi: {
		audio: "qianxi",
		trigger: { player: "phaseZhunbeiBegin" },
		preHidden: true,
		async content(event, trigger, player) {
			await player.draw();
			if (!player.hasCard((card) => {
				return lib.filter.cardDiscardable(card, player, "tweqianxi");
			}, "he")) return;
			const { cards } = await player.chooseToDiscard("he", true).set("ai", (card) => {
				let player = get.event().player;
				if (get.color(card, player)) return 7 - get.value(card, player);
				return 4 - get.value(card, player);
			}).forResult();
			if (!cards || !game.hasPlayer((target) => {
				return player != target && get.distance(player, target) <= 1;
			})) return;
			const color = get.color(cards[0], player);
			const { targets } = await player.chooseTarget(function(card, player, target) {
				return player != target && get.distance(player, target) <= 1;
			}, true).set("ai", function(target) {
				return get.effect(target, { name: "sha" }, _status.event.player, _status.event.player) + 5;
			}).forResult();
			if (targets) {
				const target = targets[0];
				player.line(target);
				target.addTempSkill("twqianxi2");
				target.markAuto("twqianxi2", color);
				player.addTempSkill("twqianxi_self");
				player.markAuto("twqianxi_self", [target]);
			}
		},
		subSkill: { self: {
			audio: "qianxi",
			charlotte: true,
			onremove: true,
			forced: true,
			trigger: { player: "phaseJieshuBegin" },
			filter(event, player) {
				return player.hasHistory("sourceDamage", (evt) => {
					if (!evt.card || evt.card.name != "sha" || !evt.player.isIn()) return false;
					if (player.getStorage("twqianxi_self").includes(evt.player)) return true;
					return false;
				});
			},
			async content(event, trigger, player) {
				let targets = [];
				player.getHistory("sourceDamage", (evt) => {
					if (!evt.card || evt.card.name != "sha") return false;
					if (player.getStorage("twqianxi_self").includes(evt.player)) targets.add(evt.player);
					return false;
				});
				player.line(targets);
				for (const target of targets) {
					target.addTempSkill("twqianxi3", { player: "phaseAfter" });
					target.markAuto("twqianxi3", target.storage.twqianxi2);
				}
			}
		} }
	},
	twqianxi2: {
		mark: true,
		charlotte: true,
		onremove: true,
		intro: {
			markcount: () => 0,
			content(storage) {
				return "不能使用或打出" + get.translation(storage) + "手牌";
			}
		},
		mod: { cardEnabled2(card, player) {
			if (get.itemtype(card) == "card" && player.getStorage("twqianxi2").includes(get.color(card)) && get.position(card) == "h") return false;
		} }
	},
	twqianxi3: {
		mod: { cardEnabled2(card, player) {
			if (get.itemtype(card) == "card" && !player.getStorage("twqianxi3").includes(get.color(card)) && get.position(card) == "h") return false;
		} },
		mark: true,
		intro: { content(storage) {
			return "不能使用或打出非" + get.translation(storage) + "手牌";
		} },
		charlotte: true,
		onremove: true
	},
	twcuorui: {
		audio: "cuorui",
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer((current) => current.countCards("h") > player.countCards("h"));
		},
		check(event, player) {
			let num = 0;
			for (const target of game.players) if (target !== player && target.countCards("h") > num) num = target.countCards("h");
			num = Math.min(num, 5 + player.countCards("h"));
			return num - player.countCards("h") >= 2;
		},
		prompt(event, player) {
			let num = 0;
			for (const target of game.players) if (target !== player && target.countCards("h") > num) num = target.countCards("h");
			num = Math.min(num, 5 + player.countCards("h"));
			return `${get.prompt("twcuorui")}（可摸${get.cnNumber(num - player.countCards("h"))}张牌）`;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			let num = 0;
			for (const target of game.players) if (target !== player && target.countCards("h") > num) num = target.countCards("h");
			num = Math.min(num, 5 + player.countCards("h"));
			await player.drawTo(num);
			if (!player.isDisabledJudge()) {
				player.disableJudge();
				return;
			}
			const result = await player.chooseTarget({
				prompt: "挫锐：是否对一名其他角色造成1点伤害？",
				filterTarget: lib.filter.notMe,
				ai: (target) => get.damageEffect(target, player, player)
			}).forResult();
			if (result.bool) {
				player.line(result.targets[0]);
				result.targets[0].damage();
			}
		}
	},
	twliewei: {
		audio: "liewei",
		trigger: { source: "dieAfter" },
		forced: true,
		async content(event, trigger, player) {
			let index = 0;
			if (player.hasSkill("twcuorui", null, null, false) && player.awakenedSkills.includes("twcuorui")) index = (await player.chooseControl({
				prompt: "裂围：请选择一项",
				choiceList: ["摸两张牌", "重置〖挫锐〗"],
				ai: () => 1
			}).forResult()).index;
			if (index === 0) player.draw(2);
			else player.restoreSkill("twcuorui");
		}
	},
	twzhengrong: {
		audio: "drlt_zhenrong",
		trigger: {
			player: "useCardAfter",
			source: "damageSource"
		},
		filter(event, player) {
			if (!event.isPhaseUsing(player)) return false;
			if (event.name === "damage") return player.getHistory("sourceDamage", (evt) => evt.getParent("phaseUse") === event.getParent("phaseUse")).indexOf(event) === 0;
			if (!event.targets || event.targets.every((target) => target === player)) return false;
			return player.getAllHistory("useCard", (evt) => evt.isPhaseUsing(player) && !evt.targets.every((target) => target === player)).indexOf(event) % 2 === 1;
		},
		async cost(event, trigger, player) {
			if (!game.hasPlayer((target) => target !== player && target.hasCards("he"))) {
				event.result = { bool: false };
				return;
			}
			event.result = await player.chooseTarget({
				prompt: get.prompt(event.skill),
				prompt2: "将一名其他角色的一张牌置于武将牌上，称为“荣”",
				filterTarget: (card, player, target) => target !== player && target.hasCards("he"),
				ai: (target) => get.effect(target, { name: "guohe_copy2" }, player, player)
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			event.target = target;
			const cardResult = await player.choosePlayerCard({
				target,
				position: "he",
				forced: true
			}).forResult();
			if (cardResult.bool) {
				const next = player.addToExpansion({
					cards: cardResult.links,
					source: target,
					animate: "give"
				});
				next.gaintag.add("twzhengrong");
				await next;
			}
		},
		marktext: "荣",
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) player.loseToDiscardpile({ cards });
		},
		intro: {
			content: "expansion",
			markcount: "expansion"
		}
	},
	twhongju: {
		derivation: ["twqingce", "twsaotao"],
		audio: "drlt_hongju",
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			return player.getExpansions("twzhengrong").length >= 3;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.draw(player.getExpansions("twzhengrong").length);
			if (player.hasCards("h")) {
				const moveResult = await player.chooseToMove({
					prompt: "鸿举：请选择要交换的手牌和“荣”",
					list: [[
						`${get.translation(player)}（你）的“荣”`,
						player.getExpansions("twzhengrong"),
						"twzhengrong_tag"
					], ["手牌区", player.getCards("h")]],
					processAI: (list) => {
						const player = _status.event.player;
						const cards = list[0][1].concat(list[1][1]).sort((a, b) => player.getUseValue(a) - player.getUseValue(b));
						return [cards.splice(0, player.getExpansions("twzhengrong").length), cards];
					}
				}).set("filterMove", (from, to) => typeof to !== "number").forResult();
				if (moveResult.bool) {
					const pushs = moveResult.moved[0];
					const gains = moveResult.moved[1];
					pushs.removeArray(player.getExpansions("twzhengrong"));
					gains.removeArray(player.getCards("h"));
					if (pushs.length && pushs.length === gains.length) {
						await player.addToExpansion({
							cards: pushs,
							source: player,
							animate: "giveAuto",
							gaintag: ["twzhengrong"]
						});
						game.log(player, "将", pushs, "作为“荣”置于武将牌上");
						await player.gain({
							cards: gains,
							animate: "gain2"
						});
					}
				}
			}
			player.addSkills("twqingce");
			if ((await player.chooseBool({
				prompt: "是否减1点体力上限并获得〖扫讨〗？",
				ai: () => _status.event.bool
			}).set("bool", player.isDamaged() && player.countCards("h") >= 3 && Math.random() < .5).forResult())?.bool) {
				await player.loseMaxHp();
				player.addSkills("twsaotao");
				await game.delayx();
			}
		},
		ai: { combo: "twzhengrong" }
	},
	twqingce: {
		enable: "phaseUse",
		audio: "drlt_qingce",
		filter(event, player) {
			return player.getExpansions("twzhengrong").length > 0;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("清侧：请选择要移去的“荣”", player.getExpansions("twzhengrong"), "hidden");
			},
			backup(links, player) {
				return {
					card: links[0],
					filterCard() {
						return false;
					},
					selectCard: -1,
					filterTarget(card, player, target) {
						return target.countDiscardableCards(player, "hej") > 0;
					},
					delay: false,
					audio: "drlt_qingce",
					content: lib.skill.twqingce.contentx,
					ai: { result: { target(player, target) {
						return get.effect(target, { name: "guohe" }, player, target);
					} } }
				};
			},
			prompt: () => "弃置一名角色区域内的一张牌"
		},
		async contentx(event, trigger, player) {
			const { target } = event;
			const card = lib.skill.twqingce_backup.card;
			await player.loseToDiscardpile({ cards: [card] });
			if (target.hasDiscardableCards(player, "hej")) await player.discardPlayerCard({
				target,
				position: "hej",
				forced: true
			});
		},
		ai: {
			combo: "twzhengrong",
			order: 8,
			result: { player(player) {
				if (game.hasPlayer((target) => get.effect(target, { name: "guohe" }, player, player) > 4 * Math.max(0, 5 - player.getExpansions("twzhengrong").length))) return 1;
				return 0;
			} }
		}
	},
	twsaotao: {
		trigger: { player: "useCard" },
		filter(event, player) {
			return event.card.name == "sha" || get.type(event.card) == "trick";
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.directHit.addArray(game.players);
			game.log(trigger.card, "不可被响应");
		},
		ai: { directHit_ai: true }
	},
	twxingwu: {
		audio: "xingwu",
		trigger: { player: "phaseDiscardBegin" },
		filter(event, player) {
			return player.hasCards("he");
		},
		async cost(event, trigger, player) {
			const shouldPlace = player.needsToDiscard() || player.getExpansions("twxingwu").length > 1;
			event.result = await player.chooseCard({
				position: "he",
				prompt: get.prompt(event.skill),
				prompt2: "将一张牌置于武将牌上作为“星舞”",
				ai: (card) => {
					if (shouldPlace) return 20 - get.value(card);
					return 7 - get.value(card);
				}
			}).forResult();
		},
		async content(event, trigger, player) {
			await player.addToExpansion({
				cards: event.cards,
				source: player,
				animate: "give",
				gaintag: ["twxingwu"]
			});
			await game.delayx();
			if (player.getExpansions("twxingwu").length < 3 || !game.hasPlayer((current) => current !== player)) return;
			const shouldLaunch = game.hasPlayer((current) => get.damageEffect(current, player, player) < 0);
			const buttonResult = await player.chooseButton({
				createDialog: ["是否移去三张“星舞”牌并发射核弹？", player.getExpansions("twxingwu")],
				selectButton: 3,
				ai: () => shouldLaunch ? 1 : 0
			}).forResult();
			if (!buttonResult.bool) return;
			await player.loseToDiscardpile({ cards: buttonResult.links });
			const targetResult = await player.chooseTarget({
				prompt: "星舞：选择一名其他角色",
				prompt2: "弃置其装备区内的所有牌。然后对其造成2点伤害（若其性别包含女性则改为1点）",
				forced: true,
				filterTarget: lib.filter.notMe,
				ai: (target) => get.damageEffect(target, player, player) * Math.sqrt(4 + target.countCards("e", (card) => get.value(card, target) > 0)) * (target.hasSex("female") ? 1 : 2)
			}).forResult();
			if (!targetResult.bool || !targetResult.targets?.length) return;
			const target = targetResult.targets[0];
			player.line(target, "green");
			const num = target.countCards("e");
			if (num) await player.discardPlayerCard({
				target,
				position: "e",
				selectButton: num,
				forced: true
			});
			await target.damage(target.hasSex("female") ? 1 : 2);
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
			onunmark(storage, player) {
				if (player.hasSkill("twpingting")) return;
				player.removeAdditionalSkill("twpingting");
			}
		},
		onremove(player, skill) {
			if (player.hasSkill("twpingting")) return;
			const cards = player.getExpansions(skill);
			if (cards.length) player.loseToDiscardpile({ cards });
		}
	},
	twpingting: {
		trigger: { global: ["roundStart", "dying"] },
		init(player, skill) {
			if (player.getExpansions("twxingwu").length) player.addAdditionalSkill(skill, ["tianxiang", "liuli"]);
			else player.removeAdditionalSkill(skill);
		},
		filter(event, player) {
			if (event.name === "dying") return player === _status.currentPhase && event.player !== player;
			return true;
		},
		forced: true,
		group: "twpingting_update",
		derivation: ["tianxiang", "liuli"],
		async content(event, trigger, player) {
			await player.draw();
			const result = await player.chooseCard({
				position: "he",
				prompt: "娉婷：将一张牌置于武将牌上，称为“星舞”",
				forced: true,
				ai: (card) => -get.value(card)
			}).forResult();
			if (result.bool) await player.addToExpansion({
				cards: result.cards,
				source: player,
				animate: "give",
				gaintag: ["twxingwu"]
			});
		},
		onremove(player, skill) {
			if (player.hasSkill("twxingwu")) return;
			const cards = player.getExpansions(skill);
			if (cards.length) player.loseToDiscardpile({ cards });
		},
		subSkill: { update: {
			trigger: { player: [
				"loseAfter",
				"loseAsyncAfter",
				"addToExpansionAfter"
			] },
			filter(event, player) {
				const cards = player.getExpansions("twxingwu");
				const skills = player.additionalSkills.twpingting;
				return !(cards.length && skills && skills.length || !cards.length && (!skills || !skills.length));
			},
			forced: true,
			silent: true,
			async content(event, trigger, player) {
				lib.skill.twpingting.init(player, "twpingting");
			}
		} }
	},
	tianxiang_daxiaoqiao: {
		audio: 2,
		inherit: "tianxiang"
	},
	liuli_daxiaoqiao: {
		audio: 2,
		inherit: "liuli"
	},
	twxuewei: {
		audio: "xuewei",
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return event.player !== player && game.players.length > 2 && !player.hasSkill("twxuewei_round");
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player.chooseTarget({
				prompt: get.prompt2(event.skill),
				filterTarget: (card, player, target) => target !== player && target !== _status.event.getTrigger().player,
				ai: (target) => {
					if (get.attitude(player, _status.event.getTrigger().player) >= 0) return 0;
					return get.attitude(player, target);
				}
			}).forResult();
			if (!result.bool || !result.targets?.length) return;
			const target = result.targets[0];
			event.target = target;
			player.logSkill("twxuewei", trigger.player, false);
			player.addTempSkill("twxuewei_round", "roundStart");
			player.line2([trigger.player, target]);
			const result2 = await trigger.player.chooseControl({
				controls: ["选项一", "选项二"],
				choiceList: [`本回合不能对${get.translation(target)}使用【杀】且手牌上限-2`, `令${get.translation(player)}视为对你使用一张【决斗】`],
				ai: (event, ctrlPlayer) => {
					const source = event.getParent().player;
					if (get.effect(ctrlPlayer, { name: "juedou" }, source, ctrlPlayer) > 0) return 1;
					if (ctrlPlayer.hp - ctrlPlayer.countCards("h") > 2 || ctrlPlayer.hp <= 2) return 0;
					return 1;
				}
			}).forResult();
			game.log(trigger.player, "选择了", "#g【血卫】", "的", `#y${result2.control}`);
			if (result2.control === "选项一") {
				trigger.player.markAuto("twxuewei_block", [target]);
				trigger.player.addTempSkill("twxuewei_block");
			} else await player.useCard({
				card: {
					name: "juedou",
					isCard: true
				},
				targets: [trigger.player],
				addCount: false
			});
		},
		subSkill: {
			round: { charlotte: true },
			block: {
				charlotte: true,
				onremove: true,
				locked: true,
				mark: true,
				marktext: "卫",
				intro: { content(storage, player) {
					if (!storage || !storage.length) return;
					return `不能对${get.translation(storage)}使用【杀】；手牌上限-${2 * storage.length}`;
				} },
				mod: {
					maxHandcard(player, num) {
						return num - 2 * player.getStorage("twxuewei_block").length;
					},
					playerEnabled(card, player, target) {
						if (card.name === "sha" && player.getStorage("twxuewei_block").includes(target)) return false;
					}
				}
			}
		}
	},
	twliechi: {
		audio: "liechi",
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.source && event.source.hp >= player.hp && (event.source.countCards("h") > player.countCards("h") || event.source.hasCards("he"));
		},
		async cost(event, trigger, player) {
			const source = trigger.source;
			const num = source.countCards("h") - player.countCards("h");
			const list = [];
			const choiceList = [
				`令${get.translation(source)}弃置${get.cnNumber(num)}张手牌`,
				`弃置${get.translation(source)}一张牌`,
				"背水！弃置一张装备牌，然后依次执行以上所有选项"
			];
			if (source.countCards("h") > player.countCards("h")) list.push("选项一");
			else choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			if (source.hasCards("he")) list.push("选项二");
			else choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			if (source.countCards("h") > player.countCards("h") && source.hasCards("he") && player.hasCards("he", { type: "equip" }) && game.getGlobalHistory("changeHp", (evt) => evt.player === player && evt.getParent()._dyinged).length) list.push("背水！");
			else choiceList[2] = `<span style="opacity:0.5">${choiceList[2]}（未进入过濒死状态）</span>`;
			let choice;
			if (get.attitude(player, source) > 0) choice = "cancel2";
			else if (list.includes("背水！")) choice = "背水！";
			else if (num > 1) choice = "选项一";
			else choice = "选项二";
			const result = await player.chooseControl({
				controls: [...list, "cancel2"],
				prompt: get.prompt(event.skill, source),
				choiceList,
				ai: () => choice
			}).forResult();
			event.result = {
				bool: result.control !== "cancel2",
				targets: [source],
				cost_data: {
					num,
					control: result.control
				}
			};
		},
		async content(event, trigger, player) {
			const source = trigger.source;
			const { num, control } = event.cost_data;
			game.log(player, "选择了", "#g【烈斥】", "的", `#y${control}`);
			if (control !== "选项二") await source.chooseToDiscard({
				position: "h",
				selectCard: num,
				forced: true,
				allowChooseAll: true
			});
			if (control !== "选项一") await player.discardPlayerCard({
				target: source,
				position: "he",
				forced: true
			});
			if (control === "背水！") await player.chooseToDiscard({
				position: "he",
				filterCard: { type: "equip" },
				forced: true
			});
		}
	},
	twmingren: {
		marktext: "任",
		intro: {
			content: "expansion",
			markcount: "expansion"
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) player.loseToDiscardpile(cards);
		},
		group: "twmingren_change",
		audio: "nzry_mingren_1",
		trigger: {
			global: "phaseBefore",
			player: "enterGame"
		},
		forced: true,
		locked: false,
		filter(event, player) {
			return (event.name != "phase" || game.phaseNumber == 0) && !player.getExpansions("twmingren").length;
		},
		async content(event, trigger, player) {
			await player.draw();
			if (!player.countCards("h")) return;
			const result = await player.chooseCard("h", "明任：将一张手牌置于武将牌上，称为“任”", true).set("ai", function(card) {
				return 6 - get.value(card);
			}).forResult();
			if (result.bool) {
				const next = player.addToExpansion(result.cards[0], player, "give", "log");
				next.gaintag.add(event.name);
				await next;
			}
		},
		subSkill: { change: {
			audio: "nzry_mingren_1",
			trigger: { player: ["phaseUseBegin", "phaseUseEnd"] },
			filter(event, player) {
				return player.countCards("he") && player.getExpansions("twmingren").length;
			},
			async cost(event, trigger, player) {
				event.result = await player.chooseCard("he", get.prompt(event.skill), "选择一张牌替换“任”（" + get.translation(player.getExpansions("twmingren")[0]) + "）").set("ai", (card) => {
					const player = _status.event.player;
					const color = get.color(card);
					if (color == get.color(player.getExpansions("twmingren")[0])) return false;
					let num = 0;
					const list = [];
					player.countCards("he", function(cardx) {
						if (cardx != card || get.color(cardx) != color) return false;
						if (list.includes(cardx.name)) return false;
						list.push(cardx.name);
						switch (cardx.name) {
							case "wuxie":
								num += game.countPlayer() / 2.2;
								break;
							case "caochuan":
								num += 1.1;
								break;
							case "shan": num += 1;
						}
					});
					return num * (30 - get.value(card));
				}).forResult();
			},
			async content(event, trigger, player) {
				const card = player.getExpansions("twmingren")[0];
				const next = player.addToExpansion(event.cards[0], "log", "give", player);
				next.gaintag.add("twmingren");
				await next;
				if (card) await player.gain(card, "gain2");
			}
		} },
		ai: { combo: "twzhenliang" }
	},
	twzhenliang: {
		inherit: "nzry_zhenliang",
		intro: { content(storage, player, skill) {
			if (storage) return "当你或你攻击范围内的一名角色于你的回合外受到伤害时，你可以弃置一张牌令此伤害-1。然后若你以此法弃置的牌颜色与“任”的颜色相同，你摸一张牌。";
			return "出牌阶段限一次。你可以弃置一张牌并对攻击范围内的一名角色造成1点伤害。然后若你以此法弃置的牌颜色与“任”的颜色相同，你摸一张牌。";
		} },
		trigger: { global: "damageBegin4" },
		filter(event, player) {
			if (!player.countCards("he")) return false;
			if (event.name == "chooseToUse") {
				if (player.storage.twzhenliang || player.hasSkill("twzhenliang_used", null, null, false)) return false;
				return game.hasPlayer((current) => player.inRange(current));
			} else {
				if (_status.currentPhase == player || !player.storage.twzhenliang) return false;
				return event.num > 0 && event.player == player || player.inRange(event.player);
			}
		},
		async cost(event, trigger, player) {
			const { player: target } = trigger;
			const { bool, cards } = await player.chooseToDiscard("he", get.prompt(event.name.slice(0, -5), target), "弃置一张牌令此伤害-1").set("ai", (card) => {
				const { player, goon } = get.event();
				if (goon) {
					const cardx = player.getExpansions("twmingren")[0];
					if (cardx && get.color(cardx) == get.color(card, player)) return 10 - get.value(card);
					return 6 - get.value(card);
				}
				return 0;
			}).set("goon", get.attitude(player, target) > 0).forResult();
			event.result = {
				bool,
				cards,
				targets: [target]
			};
		},
		filterCard: true,
		check(card) {
			const player = get.player(), cardx = player.getExpansions("twmingren")[0];
			if (cardx && get.color(cardx, player) == get.color(card, player)) return 10 - get.value(card);
			return 7 - get.value(card);
		},
		prompt: "弃置一张牌并对攻击范围内的一名角色造成1点伤害",
		async content(event, trigger, player) {
			const { targets: [target], name: skill, cards } = event;
			player.changeZhuanhuanji(skill);
			const cardx = player.getExpansions("twmingren")[0];
			if (!trigger) {
				player.addTempSkill(skill + "_used", "phaseUseAfter");
				await target.damage("nocard");
			} else trigger.num--;
			if (cardx && get.color(cards[0], player) == get.color(cardx, player)) await player.draw();
		},
		ai: {
			order: 5,
			result: { player(player, target) {
				return get.damageEffect(target, player, player);
			} }
		},
		subSkill: { used: { charlotte: true } }
	},
	twfenwu: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return game.hasPlayer((current) => current !== player && player.canUse("sha", current, false, false));
		},
		async cost(event, trigger, player) {
			const list = [];
			player.getHistory("useCard", (evt) => {
				if (get.type(evt.card) !== "basic") return;
				const name = evt.card.name;
				const nature = game.hasNature(evt.card) ? get.nature(evt.card) : "";
				if (!list.includes(`${name}${nature}`)) list.push(`${name}${nature}`);
			});
			const addDamage = list.length > 1;
			const result = await player.chooseTarget({
				prompt: get.prompt(event.skill),
				prompt2: `失去1点体力并视为使用一张无距离限制的【杀】${addDamage ? "（伤害基数+1）" : ""}`,
				filterTarget: (card, player, target) => target !== player && player.canUse("sha", target, false, false),
				ai: (target) => {
					const player = _status.event.player;
					if (player.hp + player.countCards("hs", { name: ["tao", "jiu"] }) <= 1) return -1;
					let num = 1;
					if ((!target.mayHaveShan(player, "use") || player.hasSkillTag("directHit_ai", true, {
						target,
						card: { name: "sha" }
					}, true)) && !target.hasSkillTag("filterDamage", null, {
						player,
						card: { name: "sha" }
					})) num = 1.3;
					return get.effect(target, { name: "sha" }, player, player) * num;
				}
			}).forResult();
			event.result = {
				bool: result.bool,
				targets: result.targets,
				cost_data: addDamage
			};
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const loseHpEvent = player.loseHp();
			let num = 1;
			if (event.cost_data) {
				num = 2;
				game.log("#y杀", "的伤害基数+1");
			}
			const useCardEvent = player.useCard({
				card: {
					name: "sha",
					isCard: true
				},
				targets: [target],
				addCount: false
			});
			useCardEvent.baseDamage = num;
			await loseHpEvent;
			await useCardEvent;
		}
	},
	twfupan: {
		audio: 3,
		logAudio: (index) => typeof index == "number" ? `twfupan${index}.mp3` : 1,
		frequent: true,
		trigger: {
			player: "damageEnd",
			source: "damageSource"
		},
		onremove: true,
		async content(event, trigger, player) {
			player.storage.twfupan ??= {};
			await player.draw(trigger.num);
			if (!player.countCards("he") || !game.hasPlayer((current) => {
				return !(player.storage.twfupan[current.playerid] >= 2) && player != current;
			})) return;
			const next = player.chooseCardTarget({
				filterCard: true,
				position: "he",
				forced: true,
				filterTarget(card, player, target) {
					return !(player.storage.twfupan[target.playerid] >= 2) && player != target;
				},
				ai1(card) {
					const player = get.player();
					if (get.value(card, false, "raw") < 0) return 20 * get.value(card);
					if (player == _status.currentPhase) return 20 - player.getUseValue(card);
					return 20 - get.value(card);
				},
				ai2(target) {
					const player = get.player();
					const att = get.attitude(player, target);
					if (ui.selected.cards.length && get.value(ui.selected.cards[0], false, "raw") < 0) return -.1 - att;
					if (player.storage.twfupan[target.playerid] === void 0) return 5;
					else if (player.storage.twfupan[target.playerid] === 1) return get.damageEffect(target, player, player);
					return 1;
				},
				prompt: "请选择要交出的卡牌和目标角色"
			});
			next.set("targetprompt2", next.targetprompt2.concat([(target) => {
				const evt = get.event();
				if (!target.isIn() || !evt.filterTarget(null, evt.player, target)) return;
				return !evt.player.storage.twfupan[target.playerid] ? "你摸两张牌" : "可对其<br>造成伤害";
			}]));
			const result = await next.forResult();
			if (result?.cards?.length && result.targets?.length) {
				const { cards, targets: [target] } = result;
				player.line(target, "green");
				await player.give(cards, target);
				if (!player.storage.twfupan[target.playerid]) {
					player.logSkill(event.name, [target], null, null, [2]);
					player.storage.twfupan[target.playerid] = 1;
					await player.draw(2);
				} else if ((await player.chooseBool(`复叛：是否对${get.translation(target)}造成1点伤害？`, "然后你不能再因此技能交给其牌").set("ai", () => _status.event.bool).set("bool", get.damageEffect(target, player, player) > 0).forResult())?.bool) {
					player.logSkill(event.name, [target], null, null, [3]);
					player.storage.twfupan[target.playerid]++;
					player.line(target, "fire");
					await target.damage();
				}
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			threaten: .9
		}
	},
	twyaohu: {
		audio: "yinlang",
		trigger: { player: "phaseBegin" },
		filter(event, player) {
			return !player.hasSkill("twyaohu_round") && game.hasPlayer((current) => current.group && current.group !== "unknown");
		},
		async cost(event, trigger, player) {
			const list = [];
			game.countPlayer((current) => {
				if (current.group && current.group !== "unknown") list.add(current.group);
			});
			list.sort((a, b) => lib.group.indexOf(a) - lib.group.indexOf(b));
			if (!player.hasSkill("twyaohu")) list.push("cancel2");
			const getn = (group) => game.countPlayer((current) => {
				if (current.group !== group) return false;
				if (player === current) return 2;
				if (get.attitude(current, player) > 0) return 1;
				return 1.3;
			});
			const choice = [...list].sort((a, b) => getn(b) - getn(a))[0];
			const result = await player.chooseControl({
				controls: list,
				prompt: "邀虎：请选择一个势力",
				choice: list.indexOf(choice),
				ai: () => _status.event.choice
			}).forResult();
			event.result = {
				bool: result.control !== "cancel2",
				targets: game.filterPlayer((current) => current.group === result.control),
				cost_data: result.control
			};
		},
		async content(event, trigger, player) {
			const group = event.cost_data;
			game.log(player, "选择了", `#y${get.translation(group + 2)}`);
			player.storage.yaohu = group;
			player.storage.twyaohu = group;
			player.markSkill("twyaohu");
		},
		ai: { combo: "jutu" },
		intro: { content: "已选择了$势力" },
		group: "twyaohu_gain",
		subSkill: {
			round: {},
			gain: {
				audio: "yinlang",
				trigger: { global: "phaseUseBegin" },
				filter(event, player) {
					return player !== event.player && event.player.group === player.storage.yaohu && event.player.isIn() && player.getExpansions("jutu").length > 0;
				},
				forced: true,
				locked: false,
				logTarget: "player",
				async content(event, trigger, player) {
					const target = trigger.player;
					event.target = target;
					const buttonResult = await target.chooseButton({
						createDialog: ["选择获得一张“生”", player.getExpansions("jutu")],
						forced: true,
						ai: (button) => get.value(button.link, player)
					}).forResult();
					if (buttonResult.bool) await target.gain({
						cards: buttonResult.links,
						source: player,
						animate: "give"
					});
					if (!game.hasPlayer((current) => current !== player && current !== target)) {
						player.addTempSkill("twyaohu_effect");
						return;
					}
					const target2 = (await player.chooseTarget({
						forced: true,
						prompt: `选择${get.translation(target)}使用【杀】的目标`,
						filterTarget: (card, player, target) => target !== player && target !== _status.event.source,
						ai: (target) => {
							const evt = _status.event;
							return get.effect(target, { name: "sha" }, evt.source, evt.player);
						}
					}).set("source", target).forResult()).targets[0];
					player.line(target2, "green");
					if (!(await target.chooseToUse({
						prompt: `对${get.translation(target2)}使用一张杀，否则本回合使用伤害牌指定${get.translation(player)}为目标时须交给${get.translation(player)}两张牌，否则此牌对${get.translation(player)}无效`,
						filterCard: (card, player, event) => {
							if (get.name(card) !== "sha") return false;
							return lib.filter.filterCard(card, player, event);
						},
						filterTarget: (card, player, target) => {
							if (target !== _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) return false;
							return lib.filter.targetEnabled(card, player, target);
						},
						complexTarget: true
					}).set("targetRequired", true).set("complexSelect", true).set("sourcex", target2).set("addCount", false).forResult()).bool) player.addTempSkill("twyaohu_effect");
				}
			},
			effect: {
				audio: "yinlang",
				trigger: { target: "useCardToTarget" },
				charlotte: true,
				forced: true,
				filter(event, player) {
					return event.player === _status.currentPhase && get.is.damageCard(event.card);
				},
				logTarget: "player",
				async content(event, trigger, player) {
					let result = { bool: false };
					if (trigger.player.countCards("he") >= 2) result = await trigger.player.chooseCard({
						selectCard: 2,
						prompt: `交给${get.translation(player)}两张牌，否则取消${get.translation(trigger.card)}对其的目标`,
						position: "he",
						ai: (card) => {
							if (_status.event.goon) return 5 - get.value(card);
							return 0;
						}
					}).set("goon", get.effect(player, trigger.card, trigger.player, trigger.player) > 0).forResult();
					if (result.bool) await trigger.player.give(result.cards, player);
					else {
						trigger.untrigger();
						trigger.targets.remove(player);
						trigger.getParent().triggeredTargets1.remove(player);
					}
				}
			}
		}
	},
	twjiaohua: {
		audio: 2,
		trigger: { global: "gainAfter" },
		filter(event, player) {
			if (event.getParent().name != "draw") return false;
			if (event.player != player && !event.player.isMinHp()) return false;
			var cards = event.cards, list = [
				"basic",
				"trick",
				"equip"
			];
			for (var card of cards) if (list.includes(get.type2(card))) list.remove(get.type2(card));
			for (var type of event.player.getStorage("twjiaohua_gained")) if (list.includes(type)) list.remove(type);
			return list.length > 0;
		},
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		prompt2(event, player) {
			var cards = event.cards, list = [
				"basic",
				"trick",
				"equip"
			];
			for (var card of cards) if (list.includes(get.type2(card))) list.remove(get.type2(card));
			for (var type of event.player.getStorage("twjiaohua_gained")) if (list.includes(type)) list.remove(type);
			return "令" + (event.player == player ? "你" : get.translation(event.player)) + "从牌堆或弃牌堆中获得一张" + (event.player.isUnderControl(true) ? list.map((i) => get.translation(i) + "牌").join("、").replace(/(.*)、/, "$1或") : "本次未获得的类别的牌");
		},
		logTarget: "player",
		async content(event, trigger, player) {
			trigger.player.addTempSkill("twjiaohua_gained");
			const cards = trigger.cards;
			const list = [
				"basic",
				"trick",
				"equip"
			];
			for (const card of cards) if (list.includes(get.type2(card))) list.remove(get.type2(card));
			for (const type of trigger.player.getStorage("twjiaohua_gained")) if (list.includes(type)) list.remove(type);
			list.randomSort();
			const card = get.cardPile((card) => {
				return list.includes(get.type2(card));
			});
			if (card) {
				trigger.player.gain({
					cards: [card],
					animate: "gain2"
				});
				trigger.player.markAuto("twjiaohua_gained", [get.type2(card)]);
			}
		},
		subSkill: { gained: {
			onremove: true,
			charlotte: true
		} }
	},
	twkujian: {
		audio: 3,
		enable: "phaseUse",
		filterCard: true,
		selectCard: [1, 3],
		usable: 1,
		discard: false,
		lose: false,
		delay: false,
		filterTarget: lib.filter.notMe,
		global: "twkujian_ai",
		check(card) {
			if (ui.selected.cards.length && ui.selected.cards[0].name == "du") return 0;
			if (!ui.selected.cards.length && card.name == "du") return 20;
			var player = get.owner(card);
			if (ui.selected.cards.length >= Math.max(2, player.countCards("h") - player.hp)) return 0;
			if (player.hp == player.maxHp || player.storage.jsprende < 0 || player.countCards("h") <= 1) {
				var players = game.filterPlayer();
				for (var i = 0; i < players.length; i++) if (players[i].hasSkill("haoshi") && !players[i].isTurnedOver() && !players[i].hasJudge("lebu") && get.attitude(player, players[i]) >= 3 && get.attitude(players[i], player) >= 3) return 11 - get.value(card);
				if (player.countCards("h") > player.hp) return 10 - get.value(card);
				if (player.countCards("h") > 2) return 6 - get.value(card);
				return -1;
			}
			return 10 - get.value(card);
		},
		logAudio: () => 1,
		async content(event, trigger, player) {
			const { target, cards } = event;
			player.give(cards, target).gaintag.add("twkujianx");
			player.addSkill("twkujian_draw");
			player.addSkill("twkujian_discard");
		},
		ai: {
			expose: .2,
			order: 7,
			result: { target(player, target) {
				if (target.hasSkillTag("nogain")) return 0;
				if (ui.selected.cards.length && ui.selected.cards[0].name == "du") {
					if (target.hasSkillTag("nodu")) return 0;
					return -10;
				}
				if (target.hasJudge("lebu")) return 0;
				var nh = target.countCards("h");
				var np = player.countCards("h");
				if (player.hp == player.maxHp || player.storage.jsprende < 0 || player.countCards("h") <= 1) {
					if (nh >= np - 1 && np <= player.hp && !target.hasSkill("haoshi")) return 0;
				}
				return Math.max(1, 5 - nh);
			} },
			effect: { target_use(card, player, target) {
				if (player == target && get.type(card) == "equip") {
					if (player.countCards("e", { subtype: get.subtype(card) })) {
						if (game.hasPlayer(function(current) {
							return current != player && get.attitude(player, current) > 0;
						})) return 0;
					}
				}
			} }
		},
		subSkill: {
			draw: {
				audio: "twkujian2.mp3",
				trigger: { global: ["useCardAfter", "respondAfter"] },
				forced: true,
				logTarget: "player",
				charlotte: true,
				filter(event, player) {
					return player !== event.player;
				},
				getIndex(event, player) {
					let num = 0;
					event.player.getHistory("lose", (evt) => {
						if (event != (evt.relatedEvent || evt.getParent())) return false;
						for (let i in evt.gaintag_map) if (evt.gaintag_map[i].includes("twkujianx")) num++;
					});
					return num;
				},
				async content(event, trigger, player) {
					await game.asyncDraw([player, trigger.player]);
					await game.delayx();
				}
			},
			discard: {
				audio: "twkujian3.mp3",
				trigger: { global: [
					"loseAfter",
					"equipAfter",
					"addJudgeAfter",
					"gainAfter",
					"loseAsyncAfter",
					"addToExpansionAfter"
				] },
				forced: true,
				charlotte: true,
				filter(event, player, name, target) {
					return target.isIn();
				},
				getIndex(event, player) {
					let targets = [];
					game.filterPlayer((current) => {
						if (player === current) return false;
						let evt = event.getl(current);
						if (!evt || !evt.hs || !evt.hs.length) return false;
						if (event.name == "lose") {
							let name = event.getParent().name;
							if (name == "useCard" || name == "respond") return false;
							for (let i in event.gaintag_map) if (event.gaintag_map[i].includes("twkujianx")) targets.push(current);
							return false;
						}
						return current.hasHistory("lose", function(evt) {
							if (event != evt.getParent()) return false;
							let name = evt.relatedEvent?.name;
							if (name == "useCard" || name == "respond") return false;
							for (let i in evt.gaintag_map) if (evt.gaintag_map[i].includes("twkujianx")) targets.push(current);
							return false;
						});
					});
					return targets.sortBySeat();
				},
				logTarget(event, player, triggername, target) {
					return target;
				},
				async content(event, trigger, player) {
					let targets = [player, event.indexedData].sortBySeat();
					for (let tar of targets) if (tar.countCards("he") > 0) await tar.chooseToDiscard("he", true);
				}
			},
			ai: {
				charlotte: true,
				ai: { effect: { player_use(card, player, target) {
					if (card.cards && card.cards.some((i) => i.hasGaintag("twkujianx")) && game.hasPlayer((current) => {
						return get.attitude(player, current) > 0;
					})) return [1, 1];
				} } },
				mod: {
					aiOrder(player, card, num) {
						if (get.itemtype(card) == "card" && card.hasGaintag("twkujianx") && game.hasPlayer((current) => {
							return get.attitude(player, current) > 0;
						})) return num + .5;
					},
					aiValue(player, card, num) {
						if (get.itemtype(card) == "card" && card.hasGaintag("twkujianx") && game.hasPlayer((current) => {
							return get.attitude(player, current) > 0;
						})) return num + .5;
					}
				}
			}
		}
	},
	twruilian: {
		audio: 2,
		trigger: { global: "roundStart" },
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget({
				prompt: get.prompt2(event.skill),
				ai(target) {
					const att = get.attitude(player, target);
					const eff = att / (player === target ? 2 : 1) + 1;
					if (att >= 0) {
						if (target.hasSkill("yongsi")) return eff * 5;
						if (target.hasSkill("zhiheng") || target.hasSkill("rezhiheng")) return eff * 4;
						if (target.hasSkill("rekurou")) return eff * 3;
						if (target.hasSkill("xinlianji") || target.hasSkill("dclianji")) return eff * 2;
						if (target.needsToDiscard()) return eff * 1.5;
						return eff;
					}
					return 0;
				}
			}).forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			player.markAuto("twruilian2", [target]);
			player.addSkill("twruilian2");
		}
	},
	twruilian2: {
		audio: "twruilian",
		trigger: { global: "phaseEnd" },
		direct: true,
		charlotte: true,
		onremove: true,
		sourceSkill: "twruilian",
		filter(event, player) {
			return player.getStorage("twruilian2").includes(event.player);
		},
		intro: { content: "已选择$" },
		async content(event, trigger, player) {
			player.removeSkill("twruilian2");
			const target = trigger.player;
			const cards = [];
			target.getHistory("lose", (evt) => {
				if (evt.type === "discard") cards.addArray(evt.cards2);
			});
			if (cards.length < 2) return;
			const controls = [];
			for (const type of [
				"basic",
				"trick",
				"equip"
			]) if (cards.some((card) => get.type2(card) === type)) controls.push(type);
			controls.push("cancel2");
			const result = await player.chooseControl({
				controls,
				prompt: `睿敛：是否与${get.translation(target)}各获得一种类型的牌？`,
				ai() {
					const { controls, player } = get.event();
					if (player.hp <= 3 && !player.hasCards("h", { name: ["shan", "tao"] }) && controls.includes("basic")) return "basic";
					if (player.countCards("he", { type: "equip" }) < 2 && controls.includes("equip")) return "equip";
					if (controls.includes("trick")) return "trick";
					return controls.filter((control) => control !== "cancel2").randomGet();
				}
			}).forResult();
			if (result.control === "cancel2") return;
			player.logSkill("twruilian2", target);
			const type = result.control;
			const targets = [target, player].sortBySeat(_status.currentPhase);
			const gains = [];
			for (const current of targets) {
				const card = get.discardPile((card) => get.type2(card) === type && !gains.some(([, gainedCard]) => gainedCard === card));
				if (card) gains.push([current, card]);
			}
			for (const [current, card] of gains) await current.gain({
				cards: [card],
				animate: "gain2"
			});
		}
	},
	twfujian: {
		audio: 2,
		group: "twfujian_lose",
		trigger: {
			global: "phaseBefore",
			player: ["enterGame", "phaseZhunbeiBegin"]
		},
		filter(event, player) {
			if (player.getEquips(1).length) return false;
			return event.name != "phase" || game.phaseNumber == 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const card = get.cardPile2((card) => {
				return get.type(card) === "equip" && get.subtype(card) === "equip1";
			}, "random");
			event.card = card;
			if (card) player.equip(card);
			else {
				game.log("但是牌堆中没有武器牌了！");
				event.finish();
			}
		},
		subSkill: { lose: {
			audio: "twfujian",
			trigger: {
				player: "loseAfter",
				global: [
					"equipAfter",
					"addJudgeAfter",
					"gainAfter",
					"loseAsyncAfter",
					"addToExpansionAfter"
				]
			},
			filter(event, player) {
				if (player == _status.currentPhase) return false;
				if (event.name == "gain" && event.player == player) return false;
				var evt = event.getl(player);
				if (evt && evt.cards2 && evt.cards2.some((i) => get.subtype(i) == "equip1")) return true;
				return false;
			},
			forced: true,
			async content(event, trigger, player) {
				player.loseHp();
			}
		} }
	},
	twjianwei: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			if (!player.getEquips(1).length) return false;
			return game.hasPlayer((current) => player.inRange(current) && player.canCompare(current));
		},
		pindianCheck(player, target) {
			const hs = player.getCards("h").sort((a, b) => b.number - a.number);
			const ts = target.getCards("h").sort((a, b) => b.number - a.number);
			if (!hs.length || !ts.length) return 0;
			return Math.min(13, hs[0].number + player.getAttackRange()) > ts[0].number || ts[0].number > 9 && get.value(ts[0]) <= 5 || target.hasCards("j");
		},
		locked: false,
		group: ["twjianwei_pindian", "twjianwei_zhaocha"],
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget({
				prompt: get.prompt(event.skill),
				prompt2: "与攻击范围内的一名角色拼点。若你赢，你获得其每个区域里的一张牌；若其赢，其获得你装备区里的武器牌",
				filterTarget: (card, player, target) => player.inRange(target) && player.canCompare(target),
				ai(target) {
					if (lib.skill.twjianwei.pindianCheck(player, target)) return -5 * get.attitude(player, target);
					return -get.attitude(player, target);
				}
			}).forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			const result = await player.chooseToCompare(target).forResult();
			if (result.bool) {
				const num = [
					"h",
					"e",
					"j"
				].filter((position) => target.hasCards(position)).length;
				if (num) await player.gainPlayerCard({
					target,
					selectButton: num,
					position: "hej",
					forced: true,
					filterButton: (button) => {
						return ui.selected.buttons.every((selected) => get.position(button.link) !== get.position(selected.link));
					}
				});
			} else if (!result.tie) {
				const cards = player.getEquips(1);
				if (cards.length) await target.gain({
					cards,
					source: player,
					animate: "give"
				});
			}
		},
		mod: { aiValue(player, card, num) {
			if (card.name === "qinggang" || card.name === "qibaodao") return num / 5;
		} },
		ai: {
			unequip: true,
			unequip_ai: true,
			skillTagFilter(player, tag, arg) {
				if (!arg || !arg.card || arg.card.name !== "sha" || !player.getEquip(1)) return false;
			}
		},
		subSkill: {
			pindian: {
				audio: "twjianwei",
				trigger: {
					player: "compare",
					target: "compare"
				},
				filter(event, player) {
					if (!player.getEquips(1).length || player.getAttackRange() <= 0) return false;
					if (event.player === player) return !event.iwhile;
					return true;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const num = player.getAttackRange();
					if (player === trigger.player) trigger.num1 = Math.min(13, trigger.num1 + num);
					else trigger.num2 = Math.min(13, trigger.num2 + num);
					game.log(player, `的拼点牌点数+${num}`);
				}
			},
			zhaocha: {
				trigger: { global: "phaseZhunbeiBegin" },
				filter(event, player) {
					if (event.player === player) return false;
					return event.player.canCompare(player);
				},
				direct: true,
				async content(event, trigger, player) {
					const choice = get.attitude(trigger.player, player) < 0 && !lib.skill.twjianwei.pindianCheck(player, trigger.player);
					if (!(await trigger.player.chooseBool({
						prompt: `剑威：是否与${get.translation(player)}拼点？`,
						prompt2: "若你赢，你获得其装备区里的武器牌；若其赢，其获得你每个区域里的一张牌",
						choice,
						ai: () => get.event().choice
					}).forResult()).bool) return;
					trigger.player.logSkill("twjianwei", player);
					const result = await trigger.player.chooseToCompare(player).forResult();
					if (result.tie) return;
					if (result.bool) {
						const cards = player.getEquips(1);
						if (cards.length) await trigger.player.gain({
							cards,
							source: player,
							animate: "give"
						});
						return;
					}
					const num = [
						"h",
						"e",
						"j"
					].filter((position) => trigger.player.hasCards(position)).length;
					if (num) await player.gainPlayerCard({
						target: trigger.player,
						selectButton: num,
						position: "hej",
						forced: true,
						filterButton: (button) => {
							return ui.selected.buttons.every((selected) => get.position(button.link) !== get.position(selected.link));
						}
					});
				}
			}
		}
	},
	twtanfeng: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer((current) => current !== player && current.hasDiscardableCards(player, "hej"));
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget({
				prompt: get.prompt2(event.skill),
				filterTarget: (card, player, target) => target !== player && target.hasDiscardableCards(player, "hej"),
				ai: (target) => {
					const player = _status.event.player;
					let num = 1;
					if (get.attitude(player, target) > 0) num = 3;
					else if (!target.hasCards("he") || !target.canUse("sha", player)) {
						if (target.hp + target.countCards("hs", { name: ["tao", "jiu"] }) <= 1) num = 2;
						else num = 1.2;
					}
					return get.effect(target, { name: "guohe" }, player, player) * num * (player.hp <= 1 && get.attitude(player, target) <= 0 ? 0 : 1);
				}
			}).setHiddenSkill(event.skill).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.discardPlayerCard({
				target,
				position: "hej",
				forced: true
			});
			const useResult = await target.chooseCardTarget({
				position: "hes",
				prompt: `选择一张牌当做【杀】对${get.translation(player)}使用`,
				prompt2: "或点击“取消”，受到其造成的1点火焰伤害，并令其跳过本回合的一个阶段（准备阶段和结束阶段除外）",
				filterCard(card, player) {
					return player.canUse(get.autoViewAs({ name: "sha" }, [card]), _status.event.getParent().player, false);
				},
				filterTarget(card, player, target) {
					const source = _status.event.getParent().player;
					if (target !== source && !ui.selected.targets.includes(source)) return false;
					card = get.autoViewAs({ name: "sha" }, [card]);
					return lib.filter.filterTarget.apply(this, arguments);
				},
				selectTarget() {
					let card = get.card();
					const player = get.player();
					if (!card) return;
					card = get.autoViewAs({ name: "sha" }, [card]);
					const range = [1, 1];
					game.checkMod(card, player, range, "selectTarget", player);
					return range;
				},
				ai1(card) {
					const player = _status.event.player;
					const target = _status.event.getParent().player;
					const eff = get.effect(target, get.autoViewAs({ name: "sha" }, [card]), player, player);
					const eff2 = get.damageEffect(player, target, player, "fire");
					if (eff < 0 || eff2 > 0 || eff2 > eff || get.tag(card, "recover")) return 0;
					return (player.hp === 1 ? 10 : 6) - get.value(card);
				},
				ai2(target) {
					if (target === _status.event.getParent().player) return 100;
					return get.effect(target, { name: "sha" }, _status.event.player);
				}
			}).forResult();
			if (useResult.bool) {
				const card = get.autoViewAs({ name: "sha" }, useResult.cards);
				await target.useCard({
					card,
					cards: useResult.cards,
					targets: useResult.targets,
					addCount: false
				});
				return;
			}
			player.line(target, "fire");
			await target.damage({
				num: 1,
				nature: "fire"
			});
			if (!target.isIn()) return;
			const list = [];
			const list2 = [];
			const phaseMap = {
				phaseJudge: "判定阶段",
				phaseDraw: "摸牌阶段",
				phaseUse: "出牌阶段",
				phaseDiscard: "弃牌阶段"
			};
			for (const phase of [
				"phaseJudge",
				"phaseDraw",
				"phaseUse",
				"phaseDiscard"
			]) {
				if (player.skipList.includes(phase)) continue;
				const phaseName = phaseMap[phase];
				list.push(phaseName);
				if (phaseName !== "判定阶段" && phaseName !== "弃牌阶段") list2.push(phaseName);
			}
			const attitude = get.attitude(target, player);
			let choice;
			if (attitude > 0) choice = list.includes("判定阶段") && player.hasCards("j") ? "判定阶段" : "弃牌阶段";
			else if (list.includes("摸牌阶段") && player.hasJudge("lebu")) choice = "摸牌阶段";
			else if (list.includes("出牌阶段") && player.hasJudge("bingliang") || player.needsToDiscard() > 0) choice = "出牌阶段";
			else choice = list2.randomGet();
			const controlResult = await target.chooseControl({
				controls: list,
				prompt: `探锋：令${get.translation(player)}跳过一个阶段`,
				ai: () => _status.event.choice
			}).set("choice", choice).forResult();
			for (const phase in phaseMap) if (phaseMap[phase] === controlResult.control) player.skip(phase);
			target.popup(controlResult.control);
			target.line(player);
			game.log(player, "跳过了", `#y${controlResult.control}`);
		}
	},
	twzhibian: {
		audio: "zhibian",
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return game.hasPlayer((current) => current !== player && player.canCompare(current));
		},
		async cost(event, trigger, player) {
			const canInitiate = player.hasCard((card) => card.number >= 14 - player.hp && get.value(card) <= 5);
			event.result = await player.chooseTarget({
				prompt: get.prompt(event.skill),
				prompt2: "与一名其他角色拼点",
				filterTarget: (card, player, target) => target !== player && player.canCompare(target),
				ai: (target) => {
					if (!canInitiate) return false;
					const attitude = get.attitude(player, target);
					if (attitude < 0 && (target.countCards("h") > 1 || target.hasCards("e", (card) => player.canEquip(card) && get.effect(player, card, target, player) > 0))) return -attitude / Math.sqrt(target.countCards("h"));
					if (!player.isDamaged()) return false;
					if (attitude <= 0) return (1 - attitude) / Math.sqrt(target.countCards("h"));
					return Math.sqrt(2 / attitude * Math.sqrt(target.countCards("h")));
				}
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (!(await player.chooseToCompare(target).forResult()).bool) {
				await player.loseHp();
				return;
			}
			const controls = [];
			const choiceList = [
				`将${get.translation(target)}区域中的一张牌移动到你的区域内`,
				"回复1点体力",
				"背水！弃置一张非基本牌，并依次执行上述所有选项"
			];
			if (target.hasCards("h") || target.hasCard((card) => player.canEquip(card), "e") || target.hasCard((card) => player.canAddJudge(card), "j")) controls.push("选项一");
			else choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			if (player.isDamaged()) controls.push("选项二");
			else choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			if (!controls.length) return;
			if (controls.length > 1 && player.hasCards("he", (card) => get.type(card) !== "basic")) controls.push("背水！");
			else choiceList[2] = `<span style="opacity:0.5">${choiceList[2]}</span>`;
			controls.push("cancel2");
			const control = (await player.chooseControl({
				controls,
				prompt: "直辩：选择一项",
				choiceList,
				ai: (event) => {
					if (get.event().controls.includes("背水！") && player.isDamaged() && (target.hasCards("h") || target.hasCards("e", (card) => player.canEquip(card) && get.value(card, target) >= 4 + player.getDamagedHp()))) return 2;
					if (player.isDamaged() && (player.hp <= 2 || !target.hasCards("h") && !target.hasCards("e", (card) => player.canEquip(card) && get.value(card, target) >= 4 + player.getDamagedHp()))) return 1;
					return 0;
				}
			}).forResult()).control;
			if (control === "cancel2") return;
			if ((control === "选项一" || control === "背水！") && target.hasCards("hej")) {
				const cardResult = await player.choosePlayerCard({
					target,
					position: "hej",
					filterButton(button, player) {
						const card = button.link;
						switch (get.position(card)) {
							case "h": return true;
							case "e": return player.canEquip(card);
							case "j": return player.canAddJudge(card);
							default: return false;
						}
					},
					ai: get.buttonValue,
					forced: true
				}).forResult();
				if (cardResult?.bool) {
					const card = cardResult.cards[0];
					switch (get.position(card)) {
						case "h":
							await player.gain({
								cards: [card],
								source: target,
								animate: "giveAuto"
							});
							break;
						case "e":
							target.$give(card, player, false);
							await player.equip(card);
							break;
						case "j":
							target.$give(card, player, false);
							await player.addJudge(card);
					}
				}
			}
			if (control === "选项二" || control === "背水！") await player.recover();
			if (control === "背水！" && player.hasCards("he", (card) => get.type(card) !== "basic")) await player.chooseToDiscard({
				position: "he",
				forced: true,
				filterCard: (card) => get.type(card) !== "basic"
			}).forResult();
		}
	},
	twyuyan: {
		audio: "yuyan",
		trigger: { target: "useCardToTarget" },
		filter(event, player) {
			return event.card.name === "sha" && player.hp < event.player.hp;
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			const num = get.number(trigger.card);
			const str = typeof num === "number" ? `点数大于${get.cnNumber(num)}的` : "非基本";
			const mayHaveCard = (card) => {
				if (_status.connectMode && get.position(card) === "h") return true;
				return typeof num === "number" ? get.number(card) > num : get.type(card) !== "basic";
			};
			let result;
			if (typeof num === "number" && num >= 13 || !trigger.player.hasCard(mayHaveCard, "he")) result = { bool: false };
			else result = await trigger.player.chooseCard({
				position: "he",
				filterCard(card) {
					const num = get.event()?.number;
					return typeof num === "number" ? get.number(card) > num : get.type(card) !== "basic";
				},
				prompt: `交给${get.translation(player)}一张${str}牌，或取消${get.translation(trigger.card)}对其的目标`,
				ai: (card) => {
					if (card.name === "shan" || card.name === "tao" || card.name === "jiu") return 0;
					return 6 - get.value(card);
				}
			}).set("number", num).forResult();
			if (result.bool) await trigger.player.give(result.cards, player);
			else {
				trigger.targets.remove(player);
				trigger.getParent().triggeredTargets2.remove(player);
				trigger.untrigger();
			}
		},
		ai: { effect: { target_use(card, player, target, current) {
			if (card.name === "sha" && player.hp > target.hp && get.attitude(player, target) < 0) {
				const num = get.number(card);
				const bs = player.getCards("he", (cardx) => (typeof num === "number" ? get.number(cardx) > num : get.type(cardx) !== "basic") && ![
					"tao",
					"jiu",
					"shan"
				].includes(cardx.name));
				if (bs.length < 2) return 0;
				if (player.hasSkill("jiu") || player.hasSkill("tianxianjiu")) return;
				if (bs.length <= 2) {
					for (const cardx of bs) if (get.value(cardx) < 6) return [
						1,
						0,
						1,
						-.5
					];
					return 0;
				}
				return [
					1,
					0,
					1,
					-.5
				];
			}
		} } }
	},
	twguoyi: {
		audio: "zhangming",
		trigger: { player: "useCardToTargeted" },
		filter(event, player) {
			if (event.target === player || event.card.storage && event.card.storage.twguoyi) return false;
			return (event.card.name === "sha" || get.type(event.card) === "trick") && (event.target.isMaxHp() || event.target.isMaxHandcard() || player.countCards("h") <= player.getDamagedHp() + 1);
		},
		check(event, player) {
			return get.attitude(player, event.target) <= 0;
		},
		logTarget: "target",
		group: "twguoyi_reuse",
		async content(event, trigger, player) {
			const bool1 = trigger.target.isMaxHp() || trigger.target.isMaxHandcard();
			const bool2 = player.countCards("h") <= player.getDamagedHp() + 1;
			let result;
			if (!trigger.target.hasCards("he")) result = { index: 0 };
			else result = await trigger.target.chooseControl({
				choiceList: ["本回合不能使用或打出手牌", `弃置${get.cnNumber(player.getDamagedHp() + 1)}张牌`],
				ai(_event, player) {
					if (player.countCards("h") <= player.getHandcardLimit()) return 0;
					return 1;
				}
			}).forResult();
			player.addTempSkill(`twguoyi_${result.index}`);
			if (result.index === 0) trigger.target.addTempSkill("twguoyi_hand");
			else await trigger.target.chooseToDiscard({
				position: "he",
				selectCard: player.getDamagedHp() + 1,
				forced: true
			});
			if (bool1 && bool2 || player.hasSkill("twguoyi_0") && player.hasSkill("twguoyi_1")) {
				if (!trigger.getParent().twguoyi_reuse) trigger.getParent().twguoyi_reuse = {
					name: trigger.card.name,
					nature: trigger.card.nature,
					isCard: true,
					storage: { twguoyi: true }
				};
			}
		},
		subSkill: {
			0: { charlotte: true },
			1: { charlotte: true },
			hand: {
				charlotte: true,
				mark: true,
				intro: { content: "不能使用或打出手牌" },
				mod: { cardEnabled2(card) {
					if (get.position(card) === "h") return false;
				} }
			},
			reuse: {
				charlotte: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return event.twguoyi_reuse;
				},
				direct: true,
				async content(event, trigger, player) {
					const card = trigger.twguoyi_reuse;
					for (const target of trigger.targets) if (!target.isIn() || !player.canUse(card, target, false)) return;
					if (trigger.addedTarget && !trigger.addedTarget.isIn()) return;
					if (trigger.addedTargets && trigger.addedTargets.length) {
						for (const target of trigger.addedTargets) if (!target.isIn()) return;
					}
					const next = player.useCard({
						card: get.copy(card),
						targets: trigger.targets,
						addCount: false
					});
					if (trigger.addedTarget) next.addedTarget = trigger.addedTarget;
					if (trigger.addedTargets && trigger.addedTargets.length) next.addedTargets = trigger.addedTargets.slice(0);
					await next;
				}
			}
		}
	},
	twchuhai: {
		audio: [
			"xianghai1.mp3",
			"xianghai2.mp3",
			"chuhai1.mp3",
			"chuhai2.mp3",
			"chuhai3.mp3"
		],
		trigger: { global: "phaseEnd" },
		logAudio: () => 4,
		filter(event, player) {
			const targets = [];
			player.getHistory("sourceDamage", (evt) => {
				if (player !== evt.player && evt._dyinged) targets.add(evt.player);
			});
			return targets.length >= 2;
		},
		forced: true,
		locked: false,
		dutySkill: true,
		skillAnimation: true,
		animationColor: "wood",
		group: "twchuhai_lose",
		async content(event, trigger, player) {
			game.log(player, "成功完成使命");
			player.awakenSkill("twchuhai");
			if (!player.isDisabledJudge()) await player.disableJudge();
			for (let current = player.next; current !== player; current = current.next) {
				if (!current.hasCards("he")) continue;
				const result = await current.chooseCard({
					prompt: `交给${get.translation(player)}一张牌`,
					position: "he",
					forced: true,
					ai: get.disvalue2
				}).forResult();
				if (!result.bool || !result.cards?.length) continue;
				await current.give(result.cards, player);
			}
		},
		subSkill: { lose: {
			audio: "chuhai3.mp3",
			trigger: { global: ["gainAfter", "loseAsyncAfter"] },
			forced: true,
			dutySkill: true,
			filter(event, player) {
				if (!event.getg(player).length) return false;
				return game.hasPlayer((current) => {
					if (current === player) return false;
					const evt = event.getl(current);
					return Boolean(evt?.cards?.length);
				});
			},
			async content(event, trigger, player) {
				const cards = trigger.getg(player);
				if (!cards.length) return;
				const result = await player.chooseCard({
					position: "h",
					prompt: "除害：将其中一张得到的牌置入弃牌堆",
					forced: true,
					filterCard: (card) => _status.event.cards?.includes(card),
					ai: (card) => -get.value(card)
				}).set("cards", cards).forResult();
				if (!result.bool) return;
				await player.loseToDiscardpile({ cards: result.cards });
			}
		} }
	},
	twyizhu: {
		audio: "yizhu",
		group: ["twyizhu_use", "twyizhu_discard"],
		trigger: {
			player: ["phaseJieshuBegin", "enterGame"],
			global: "phaseBefore"
		},
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			const num = Math.min(4, game.countPlayer());
			await player.draw(num);
			const hs = player.getCards("he");
			if (!hs.length) return;
			const result = hs.length > 2 ? await player.chooseCard({
				position: "he",
				forced: true,
				selectCard: 2,
				prompt: "选择两张牌洗入牌堆"
			}).forResult() : {
				bool: true,
				cards: hs
			};
			if (!result?.bool) return;
			player.$throw(result.cards.length, 1e3);
			const next = player.lose({
				cards: result.cards,
				position: ui.cardPile
			});
			next.insert_index = () => ui.cardPile.childNodes[get.rand(0, Math.min(4, game.countPlayer()) * 2 - 2)];
			player.markAuto("twyizhu", result.cards);
			await next;
			game.updateRoundNumber();
			await game.delayx();
		},
		intro: { mark(dialog, content, player) {
			if (player === game.me || player.isUnderControl()) dialog.addAuto(content);
			else {
				const names = [];
				for (const card of content) names.add(card.name);
				return get.translation(names);
			}
		} },
		subSkill: {
			use: {
				audio: "yizhu",
				trigger: { global: "useCardToPlayer" },
				filter(event, player) {
					return player.getStorage("twyizhu").length && event.player !== player && event.targets.length === 1 && event.cards.some((card) => player.getStorage("twyizhu").includes(card));
				},
				logTarget: "player",
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					if (!game.hasPlayer((current) => {
						return current !== trigger.target && lib.filter.targetEnabled2(trigger.card, trigger.player, current);
					})) return;
					const filter = (event, player) => {
						const card = event.card;
						const info = get.info(card);
						if (info.allowMultiple === false) return false;
						if (!info.multitarget) return game.hasPlayer((current) => lib.filter.targetEnabled2(card, player, current));
						return false;
					};
					const enable = filter(trigger.getParent(), trigger.player);
					let prompt2 = "操作提示：";
					if (enable) prompt2 += "选择一名合法的其他角色，以增加其为目标；或";
					prompt2 += `选择目标角色（${get.translation(trigger.target)}）和另一名合法的角色，以取消前者为目标并增加后者为目标`;
					const result = await player.chooseTarget({
						prompt: `遗珠：是否${enable ? "增加或" : ""}修改目标？`,
						prompt2,
						selectTarget: [enable ? 1 : 2, 2],
						filterTarget: (_card, player, target) => {
							const evt = get.event().getTrigger();
							const card = evt.card;
							if (target === evt.target) return true;
							if (ui.selected.targets.length && ui.selected.targets[0] !== evt.target) return false;
							return lib.filter.targetEnabled2(card, evt.player, target);
						},
						ai(target) {
							const evt = get.event().getTrigger();
							const card = evt.card;
							const player = get.event().player;
							if (target === evt.target && get.effect(evt.target, card, evt.player, player) < 0) return 100;
							if (target === evt.target) return -100;
							return get.effect(target, card, evt.player, player);
						}
					}).set("targetprompt", (target) => target === get.event().targetx ? "取消目标" : "增加目标").set("filterOk", () => {
						if (ui.selected.targets.length === 1 && ui.selected.targets[0] === get.event().targetx) return false;
						return true;
					}).set("targetx", trigger.target).set("card", trigger.card).forResult();
					if (result.bool) {
						const target = result.targets[result.targets[0] === trigger.target ? 1 : 0];
						if (result.targets.length > 1) {
							player.line2([trigger.target, target]);
							trigger.targets.remove(trigger.target);
							trigger.getParent().triggeredTargets1.remove(trigger.target);
							trigger.untrigger();
						} else player.line(target);
						trigger.targets.push(target);
					}
					const cards = trigger.cards.filter((card) => player.getStorage("twyizhu").includes(card));
					player.unmarkAuto("twyizhu", cards);
					await player.draw();
					await game.delayx();
				}
			},
			discard: {
				trigger: { global: [
					"loseAfter",
					"cardsDiscardAfter",
					"loseAsyncAfter",
					"equipAfter"
				] },
				silent: true,
				forced: true,
				locked: false,
				filter(event, player) {
					return player.getStorage("twyizhu").length && event.getd().some((card) => player.getStorage("twyizhu").includes(card));
				},
				async content(event, trigger, player) {
					const cards = trigger.getd().filter((card) => player.getStorage("twyizhu").includes(card));
					player.unmarkAuto("twyizhu", cards);
				}
			}
		}
	},
	twluanchou: {
		audio: "luanchou",
		enable: "phaseUse",
		usable: 1,
		selectTarget: 2,
		filterTarget: true,
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			game.filterPlayer().sortBySeat().forEach((current) => {
				current.removeSkills("twgonghuan");
			});
			event.targets.sortBySeat();
			for (const target of event.targets) await target.addSkills("twgonghuan");
		},
		derivation: "twgonghuan",
		ai: {
			order: 10,
			expose: .2,
			result: { target(player, target) {
				return Math.max(.1, target.hp) * (get.attitude(player, target) + 20);
			} }
		}
	},
	twgonghuan: {
		audio: "gonghuan",
		trigger: { global: "damageBegin4" },
		usable: 1,
		filter(event, player) {
			if (event.player == player) return false;
			return !event.twgonghuan && event.player.hp <= player.hp && event.player.hasSkill("twgonghuan");
		},
		check(event, player) {
			if (get.damageEffect(event.player, event.source, player) > 0 || get.attitude(player, event.player) > 0 && get.damageEffect(event.player, event.source, event.player) > 0) return false;
			return get.attitude(player, event.player) > 0 && event.player.hp < player.hp && (["君", "主"].includes(lib.translate[event.player.identity]) && !["野", "内"].includes(lib.translate[player.identity]) || player.hp + player.hujia - event.num > 0);
		},
		logTarget: "player",
		async content(event, trigger, player) {
			trigger.cancel();
			player.damage({
				source: trigger.source,
				nosource: !trigger.source,
				nature: trigger.nature,
				num: trigger.num,
				card: trigger.card,
				cards: trigger.cards
			}).twgonghuan = true;
		}
	},
	twxiawei: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		locked: false,
		group: [
			"twxiawei_init",
			"twxiawei_lose",
			"twxiawei_unmark"
		],
		async cost(event, trigger, player) {
			const result = await player.chooseControl({
				controls: [
					"1",
					"2",
					"3",
					"4",
					"cancel2"
				],
				prompt: get.prompt(event.skill),
				prompt2: "妄行：将X+1张牌置于武将牌上，称为“威”",
				ai(_event, player) {
					if (player.maxHp > 3) return 3;
					return Math.min(3, player.countCards("he") + 1);
				}
			}).forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: result.index + 1
			};
		},
		async content(event, trigger, player) {
			const num = event.cost_data;
			const cards = get.cards(num + 1);
			player.addTempSkill("wangxing");
			player.addMark("wangxing", num, false);
			player.$gain2(cards, false);
			game.log(player, "将", cards, "作为“威”置于了武将牌上");
			const next = player.loseToSpecial(cards, "twxiawei");
			next.visible = true;
			await next;
			player.markSkill("twxiawei");
			await game.delayx();
		},
		marktext: "威",
		intro: {
			mark(dialog, storage, player) {
				const cards = player.getCards("s", (card) => card.hasGaintag("twxiawei"));
				if (!cards.length) return;
				dialog.addAuto(cards);
			},
			markcount(storage, player) {
				return player.countCards("s", (card) => card.hasGaintag("twxiawei"));
			},
			onunmark(storage, player) {
				const cards = player.getCards("s", (card) => card.hasGaintag("twxiawei"));
				if (cards.length) player.loseToDiscardpile({ cards });
			}
		},
		mod: { aiOrder(player, card, num) {
			if (get.itemtype(card) === "card" && card.hasGaintag("twxiawei")) return num + .5;
		} },
		subSkill: {
			init: {
				audio: "twxiawei",
				trigger: {
					global: "phaseBefore",
					player: "enterGame"
				},
				filter(event, player) {
					return event.name !== "phase" || game.phaseNumber === 0;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const cards = [];
					for (let i = 0; i < 2; i++) {
						const card = get.cardPile2((card) => !cards.includes(card) && get.type(card) === "basic");
						if (card) cards.push(card);
					}
					if (!cards.length) return;
					player.$gain2(cards, false);
					game.log(player, "将", cards, "作为“威”置于了武将牌上");
					const next = player.loseToSpecial(cards, "twxiawei");
					next.visible = true;
					await next;
					player.markSkill("twxiawei");
					await game.delayx();
				}
			},
			lose: {
				audio: "twxiawei",
				trigger: { player: "phaseBegin" },
				filter(event, player) {
					return player.hasCards("s", (card) => card.hasGaintag("twxiawei"));
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const cards = player.getCards("s", (card) => card.hasGaintag("twxiawei"));
					await player.loseToDiscardpile({ cards });
				}
			},
			unmark: {
				trigger: { player: "loseAfter" },
				filter(event, player) {
					if (!event.ss || !event.ss.length) return false;
					return !player.hasCards("s", (card) => card.hasGaintag("twxiawei"));
				},
				charlotte: true,
				forced: true,
				silent: true,
				async content(event, trigger, player) {
					player.unmarkSkill("twxiawei");
				}
			}
		}
	},
	wangxing: {
		trigger: { player: "phaseEnd" },
		charlotte: true,
		onremove: true,
		forced: true,
		popup: false,
		filter(event, player) {
			return player.countMark("wangxing") > 0;
		},
		async content(event, trigger, player) {
			const num = player.countMark("wangxing");
			if (!(await player.chooseToDiscard({
				position: "he",
				selectCard: num,
				prompt: `妄行：请弃置${get.cnNumber(num)}张牌，或减1点体力上限`,
				ai: (card) => {
					const player = _status.event.player;
					if (player.maxHp === 1) return 100 - get.value(card);
					return 5 + Math.max(0, 5 - player.maxHp) - get.value(card);
				}
			}).forResult()).bool) await player.loseMaxHp();
		},
		intro: { content: "回合结束时，你须弃置#张牌，否则减1点体力上限" }
	},
	twqiongji: {
		audio: 2,
		trigger: { player: [
			"useCardAfter",
			"respondAfter",
			"damageBegin3"
		] },
		filter(event, player) {
			if (event.name == "damage") return !player.countCards("s", function(card) {
				return card.hasGaintag("twxiawei");
			});
			return !player.hasSkill("twqiongji_silent") && player.getHistory("lose", function(evt) {
				if ((evt.relatedEvent || evt.getParent()) != event) return false;
				for (var i in evt.gaintag_map) if (evt.gaintag_map[i].includes("twxiawei")) return true;
				return false;
			}).length > 0;
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name === "damage") trigger.num++;
			else {
				player.draw();
				player.addTempSkill("twqiongji_silent");
			}
		},
		ai: {
			combo: "twxiawei",
			halfneg: true
		},
		subSkill: { silent: { charlotte: true } }
	},
	twwanwei: {
		audio: "spwanwei",
		trigger: { global: "damageBegin4" },
		filter(event, player) {
			return event.player.isMinHp();
		},
		check(event, player) {
			return get.attitude(player, event.player) > 0 && event.player.hp < player.hp;
		},
		usable: 1,
		logTarget: "player",
		prompt2(event, player) {
			if (player != event.player) return "防止" + get.translation(event.player) + "即将受到的" + event.num + "点伤害，然后你失去1点体力";
			else if (event.player == player || !game.hasPlayer(function(current) {
				return current != player && current.maxHp > player.maxHp;
			})) return "于当前回合的结束阶段获得牌堆顶的牌并亮出牌堆底的牌，若展示的牌能被使用，你使用之";
		},
		async content(event, trigger, player) {
			const { targets: [target] } = event;
			if (target != player) {
				trigger.cancel();
				await player.loseHp();
			}
			if (target == player || player.isMaxMaxHp()) player.addTempSkill("twwanwei_effect");
		},
		subSkill: { effect: {
			audio: "spwanwei",
			charlotte: true,
			trigger: { global: "phaseJieshuBegin" },
			prompt2: "获得牌堆顶的牌并亮出牌堆底的牌，若展示的牌能被使用，你使用之",
			async content(event, trigger, player) {
				await player.gain(get.cards(1, true), "gain2");
				const card = get.bottomCards(1, true)[0];
				await player.showCards(card, get.translation(player) + "挽危：牌堆底的牌", true);
				if (player.hasUseTarget(card)) await player.chooseUseTarget(card, true);
			}
		} }
	},
	twyuejian: {
		audio: "spyuejian",
		enable: "phaseUse",
		filterCard: true,
		selectCard() {
			var player = _status.event.player;
			return [1, Math.max(1, player.countCards("h") - player.getHandcardLimit())];
		},
		complexCard: true,
		discard: false,
		lose: false,
		delay: false,
		position: "he",
		usable: 1,
		check(card) {
			if (ui.selected.cards.length >= 3) return 0;
			var player = _status.event.player;
			var num = Math.max(1, player.countCards("h") - player.getHandcardLimit());
			if (num >= 3) return 5 - get.value(card);
			if (num >= 2 && player.isDamaged() && ui.selected.cards.length < 1) return 7 - get.value(card);
			if (num >= 1 && player.isDamaged() && !ui.selected.cards.length) return 6 - get.value(card);
			return 0;
		},
		async content(event, trigger, player) {
			const { cards } = event;
			const next = player.chooseToMove();
			next.set("list", [["牌堆顶", cards], ["牌堆底"]]);
			next.set("prompt", "约俭：将这些牌置于牌堆顶或牌堆底");
			next.set("processAI", function(list) {
				var cards = list[0][1].slice(0), player = _status.event.player;
				var target = player.next;
				var att = get.sgn(get.attitude(player, target));
				var top = [];
				var judges = target.getCards("j");
				var stopped = false;
				if (player != target || !target.hasWuxie()) for (var i = 0; i < judges.length; i++) {
					var judge = get.judge(judges[i]);
					cards.sort(function(a, b) {
						return (judge(b) - judge(a)) * att;
					});
					if (judge(cards[0]) * att < 0) {
						stopped = true;
						break;
					} else top.unshift(cards.shift());
				}
				var bottom;
				if (!stopped) {
					cards.sort(function(a, b) {
						return (get.value(b, player) - get.value(a, player)) * att;
					});
					while (cards.length) {
						if (get.value(cards[0], player) <= 5 == att > 0) break;
						top.unshift(cards.shift());
					}
				}
				bottom = cards.sort(function(a, b) {
					return player.getUseValue(a) - player.getUseValue(b);
				});
				return [top, bottom];
			});
			const result = await next.forResult();
			if (result.moved?.length) {
				const { moved: [top, bottom] } = result;
				top.reverse();
				player.$throw(cards.length, 1e3);
				player.popup(get.cnNumber(top.length) + "上" + get.cnNumber(bottom.length) + "下");
				game.log(player, `将${get.cnNumber(top.length)}张牌置于牌堆顶`);
				game.log(player, `将${get.cnNumber(bottom.length)}张牌置于牌堆底`);
				await player.lose(top.concat(bottom), ui.cardPile).set("top_cards", top).set("insert_index", (event, card) => {
					if (event.top_cards.includes(card)) return ui.cardPile.firstChild;
					return null;
				});
				await game.delayx();
			}
			if (cards.length >= 3) await player.gainMaxHp();
			if (cards.length >= 2) await player.recover();
			if (cards.length >= 1) {
				player.addSkill("twyuejian_effect");
				player.addMark("twyuejian_effect", 1, false);
			}
		},
		ai: {
			order: 5,
			result: { player: 1 }
		},
		subSkill: { effect: {
			charlotte: true,
			onremove: true,
			marktext: "俭",
			intro: { content: "手牌上限+#" },
			mod: { maxHandcard(player, num) {
				return num + player.countMark("twyuejian_effect");
			} }
		} }
	},
	twmuyue: {
		audio: "shameng1.mp3",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCards("he") || player.hasSkill("twmuyue_effect");
		},
		chooseButton: {
			dialog() {
				const list = [];
				for (const i of lib.inpile) {
					const type = get.type(i);
					if (type === "basic" || type === "trick") list.push([
						type,
						"",
						i
					]);
				}
				return ui.create.dialog("睦约", [list, "vcard"]);
			},
			check(button) {
				if (!get.cardPile2((cardx) => cardx.name === button.link[2])) return 0;
				return get.value({ name: button.link[2] });
			},
			backup(links, player) {
				return {
					audio: "twmuyue",
					filterCard(card, player, target) {
						return !player.hasSkill("twmuyue_effect");
					},
					selectCard() {
						return _status.event.player.hasSkill("twmuyue_effect") ? -1 : 1;
					},
					check(card) {
						return 7 - get.value(card);
					},
					position: "he",
					card: links[0],
					filterTarget: true,
					async content(event, trigger, player) {
						const card = lib.skill.twmuyue_backup.card;
						const { target } = event;
						player.removeSkill("twmuyue_effect");
						const cardx = get.cardPile2((cardx) => cardx.name === card[2]);
						player.line(target, "green");
						if (cardx) await target.gain({
							cards: [cardx],
							animate: "gain2"
						});
						else {
							player.chat("无牌可得了吗？！");
							game.log("但是牌堆中已经没有", `#g【${get.translation(card[2])}】`, "了！");
						}
						if (event.cards?.length && get.name(event.cards[0], player) === card[2]) player.addSkill("twmuyue_effect");
					},
					ai: { result: { target(player, target) {
						let att = Math.abs(get.attitude(player, target));
						if (target.hasSkill("nogain")) att /= 10;
						return att / Math.sqrt(get.distance(player, target, "absolute"));
					} } }
				};
			},
			prompt(links, player) {
				return `${player.hasSkill("twmuyue_effect") ? "" : "弃置一张牌，"}令一名角色从牌堆中获得一张【${get.translation(links[0][2])}】`;
			}
		},
		ai: {
			order: 3,
			result: { player: 1 }
		},
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				intro: { content: "下一次发动【睦约】无需弃牌" }
			},
			backup: {}
		}
	},
	twchayi: {
		audio: "shameng2.mp3",
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget({
				prompt: get.prompt2(event.skill),
				filterTarget: lib.filter.notMe,
				ai: (target) => -get.attitude(player, target)
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			let index = 1;
			if (target.hasCards("h")) index = (await target.chooseControl({ choiceList: ["展示手牌", "下一次使用牌时候弃一张牌"] }).forResult()).index;
			target.storage.twchayi_re = [index, target.countCards("h")];
			target.addSkill("twchayi_re");
			target.markSkill("twchayi_re");
			if (index === 0) await target.showCards(target.getCards("h"), `${get.translation(target)}的手牌`);
			else {
				target.addMark("twchayi_effect", 1, false);
				target.addSkill("twchayi_effect");
			}
		},
		subSkill: {
			effect: {
				intro: { content: "使用下一张牌时弃置&张牌" },
				charlotte: true,
				onremove: true,
				audio: "twchayi",
				trigger: { player: "useCard" },
				forced: true,
				async content(event, trigger, player) {
					player.chooseToDiscard({
						position: "he",
						forced: true,
						selectCard: player.countMark("twchayi_effect")
					});
					player.removeSkill("twchayi_effect");
				}
			},
			re: {
				charlotte: true,
				onremove: true,
				audio: "twchayi",
				trigger: { player: "phaseEnd" },
				direct: true,
				filter(event, player) {
					return player.storage.twchayi_re;
				},
				async content(event, trigger, player) {
					if (player.countCards("h") !== player.storage.twchayi_re[1]) {
						player.popup("察异");
						if (player.storage.twchayi_re[0] === 0) {
							player.addMark("twchayi_effect", 1, false);
							player.addSkill("twchayi_effect");
						} else player.showCards(player.getCards("h"), `${get.translation(player)}的手牌`);
					}
					player.removeSkill("twchayi_re");
				},
				marktext: "异",
				intro: {
					markcount(storage, player) {
						if (!storage || !storage.length) return 0;
						return storage[1];
					},
					content(storage, player) {
						if (!storage || !storage.length) return;
						return `下个回合结束时，若你的手牌数不为${storage[1]}，你${storage[0] === 0 ? "下次使用牌时弃置一张牌" : "展示所有手牌"}`;
					}
				}
			}
		}
	},
	twshengxi: {
		audio: "shengxi_feiyi",
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.getHistory("useCard").length > 0 && player.getHistory("sourceDamage").length === 0;
		},
		async cost(event, trigger, player) {
			const result = await player.chooseButton([`###${get.prompt(event.skill)}###获得一张智囊并摸一张牌`, [get.zhinangs(), "vcard"]]).set("ai", (card) => (Math.random() + .5) * get.value({ name: card.link[2] }, _status.event.player)).forResult();
			event.result = {
				bool: result.bool,
				cost_data: result.links
			};
		},
		async content(event, trigger, player) {
			const card = get.cardPile2((card) => card.name === event.cost_data[0][2]);
			if (card) await player.gain({
				cards: [card],
				animate: "gain2"
			});
			await player.draw();
		},
		group: "twshengxi_zhunbei",
		subfrequent: ["zhunbei"],
		subSkill: { zhunbei: {
			audio: "shengxi_feiyi",
			trigger: { player: "phaseZhunbeiBegin" },
			frequent: true,
			prompt2: "从游戏外或牌堆中获得一张【调剂盐梅】",
			async content(event, trigger, player) {
				if (!_status.tiaojiyanmei_suits || _status.tiaojiyanmei_suits.length > 0) {
					if (!lib.inpile.includes("tiaojiyanmei")) game.broadcastAll(() => {
						lib.inpile.add("tiaojiyanmei");
					});
					if (!_status.tiaojiyanmei_suits) _status.tiaojiyanmei_suits = lib.suit.slice(0);
					await player.gain({
						cards: [game.createCard2("tiaojiyanmei", _status.tiaojiyanmei_suits.randomRemove(), 6)],
						animate: "gain2"
					});
				} else {
					const card = get.cardPile2((card) => card.name === "tiaojiyanmei");
					if (card) await player.gain({
						cards: [card],
						animate: "gain2"
					});
				}
			}
		} }
	},
	twkuanji: {
		audio: "fyjianyu",
		trigger: {
			player: "loseAfter",
			global: [
				"cardsDiscardAfter",
				"loseAsyncAfter",
				"equipAfter"
			]
		},
		filter(event, player) {
			if (event.name != "cardsDiscard") return event.getd(player, "cards2").length > 0;
			else {
				if (event.cards.filterInD("d").length <= 0) return false;
				const evt = event.getParent();
				if (evt.name != "orderingDiscard") return false;
				const evtx = evt.relatedEvent || evt.getParent();
				if (evtx.player != player) return false;
				if (evtx.name == "useCard") return false;
				return player.hasHistory("lose", (evtxx) => {
					return evtx == (evtxx.relatedEvent || evtxx.getParent());
				});
			}
		},
		usable: 1,
		async cost(event, trigger, player) {
			const cards = trigger.name != "cardsDiscard" ? trigger.getd(player, "cards2") : trigger.cards.filterInD("d");
			const result = await player.chooseButtonTarget({
				createDialog: [get.prompt2(event.skill), cards],
				filterTarget: lib.filter.notMe,
				ai1(button) {
					const player = get.player();
					if (game.hasPlayer((current) => {
						return current != player && get.attitude(player, current) > 0;
					})) return Math.abs(get.value(button.link, "raw")) + 1;
					return -get.value(button.link, "raw");
				},
				ai2(target) {
					const player = get.player();
					return get.attitude(player, target) * get.value(ui.selected.buttons[0].link, target) * (target.hasSkillTag("nogain") ? .1 : 1);
				}
			}).forResult();
			event.result = {
				bool: result?.bool,
				targets: result?.targets,
				cost_data: result?.links
			};
		},
		async content(event, trigger, player) {
			await event.targets[0].gain(event.cost_data, "gain2");
		}
	},
	shengxi_feiyi: { audio: 2 },
	twyulong: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (!event.isFirstTarget) return false;
			if (event.card.name != "sha") return false;
			return event.targets.some((target) => player.canCompare(target));
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
				return _status.event.getTrigger().targets.includes(target) && player.canCompare(target);
			}).set("ai", (target) => {
				const player = get.player();
				if (player.hasCard((card) => get.value(card) < 6, "h")) return -get.attitude(player, target);
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (!player.canCompare(target)) return;
			const result = await player.chooseToCompare(target).forResult();
			const color = get.color(result.player, false);
			if (color == "black") {
				trigger.getParent().baseDamage++;
				game.log(trigger.card, "的伤害+1");
			} else if (color == "red") {
				trigger.directHit.addArray(game.players);
				game.log(trigger.card, "不可被响应");
			}
			player.when("useCardAfter").filter((evt) => evt == trigger.getParent()).step(async (event, trigger, player) => {
				const bool = game.hasPlayer2((current) => current.hasHistory("damage", (evt) => evt.card == trigger.card), true);
				if (bool !== result.bool) return;
				player.logSkill("twyulong");
				if (bool) {
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						const stat = player.getStat("card"), name = trigger.card.name;
						if (typeof stat[name] == "number" && stat[name] > 0) stat[name]--;
						game.log(trigger.card, "不计入次数限制");
					}
				} else if (trigger.cards?.someInD()) await player.gain(trigger.cards.filterInD(), "gain2");
			});
		}
	},
	twjianming: {
		audio: 2,
		trigger: {
			player: ["useCard", "respond"],
			global: "loseAsyncAfter"
		},
		getIndex(event, player) {
			if (event.name == "loseAsync") {
				if (!event.getParent()?.name?.startsWith("chooseToCompare")) return [];
				if (!event.getl?.(player)?.cards2?.length) return [];
				return event.getl(player).cards2;
			} else {
				if (event.card.name != "sha") return [];
				return [event.card];
			}
		},
		filter(event, player, name, card) {
			const suit = get.suit(card);
			if (!lib.suit.includes(suit)) return false;
			return !player.getStorage("twjianming_used").includes(suit);
		},
		forced: true,
		async content(event, trigger, player) {
			const skill = "twjianming_used";
			player.addTempSkill(skill);
			player.markAuto(skill, get.suit(event.indexedData));
			player.addTip(skill, `剑鸣${player.getStorage(skill).sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a)).map((suit) => get.translation(suit)).join("")}`);
			await player.draw();
		},
		subSkill: { used: {
			charlotte: true,
			onremove(player, skill) {
				player.removeTip(skill);
				player.setStorage(skill, []);
			}
		} }
	},
	twzhenhu: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			if (!event.isFirstTarget || !get.is.damageCard(event.card)) return false;
			return !player.hasSkillTag("noCompareSource") && game.hasPlayer((target) => player.canCompare(target, true));
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player.chooseTarget({
				prompt: get.prompt2("twzhenhu"),
				selectTarget: [1, 3],
				filterTarget: (_card, player, target) => player.canCompare(target, true),
				ai: (target) => {
					const player = _status.event.player;
					const targets = _status.event.getTrigger().targets;
					let num = 0;
					if (player.hasSkill("twlvren")) num += 2 * (ui.selected.targets.length + 1);
					if (player.hasSkill("twchuanshu_effect")) num += 3;
					const hs = player.getCards("h").sort((a, b) => get.number(b) - get.number(a));
					if (!hs.length) return -1;
					const ts = target.getCards("h").sort((a, b) => get.number(b) - get.number(a));
					if (Math.min(13, get.number(hs[0]) + num) <= get.number(ts[0])) return -1;
					return get.effect(target, { name: "guohe_copy2" }, player, player) / 2 + (targets.includes(target) ? get.damageEffect(target, player, player) : 0);
				}
			}).forResult();
			if (!result.bool) return;
			const targets = result.targets.sortBySeat();
			event.targets = targets;
			player.logSkill("twzhenhu", targets);
			await player.draw();
			const compareResult = await player.chooseToCompare(targets, (card) => get.number(card)).setContent("chooseToCompareMeanwhile").forResult();
			if (compareResult.winner === player) {
				targets.remove(compareResult.winner);
				player.line(targets, trigger.card.nature);
				player.addTempSkill("twzhenhu_add");
				if (!trigger.card.storage) trigger.card.storage = {};
				trigger.card.storage.twzhenhu = targets;
				return;
			}
			await player.loseHp();
		},
		subSkill: { add: {
			charlotte: true,
			onremove: true,
			forced: true,
			popup: false,
			trigger: { global: "damageBegin1" },
			filter(event, player) {
				if (!event.card || !event.card.storage) return false;
				const targets = event.card.storage.twzhenhu;
				return targets && targets.includes(event.player);
			},
			async content(event, trigger, player) {
				trigger.num++;
			}
		} }
	},
	twlvren: {
		audio: 2,
		trigger: { source: "damageBegin3" },
		filter(event, player) {
			return event.player !== player && event.player.isIn() && !event.player.hasMark("twlvren");
		},
		logTarget: "player",
		forced: true,
		locked: false,
		group: ["twlvren_more", "twlvren_add"],
		async content(event, trigger, player) {
			trigger.player.addMark("twlvren", 1);
		},
		ai: { effect: { player(card, player, target) {
			if (target && target.hasMark("twlvren")) return .33;
		} } },
		marktext: "刃",
		intro: {
			name2: "刃",
			content: "mark"
		},
		subSkill: {
			more: {
				audio: "twlvren",
				trigger: { player: "useCard2" },
				filter(event, player) {
					const card = event.card;
					const info = get.info(card);
					if (info.allowMultiple === false) return false;
					if (event.targets && !info.multitarget) return get.is.damageCard(event.card) && event.targets && game.hasPlayer((target) => {
						return target.hasMark("twlvren") && !event.targets.includes(target) && lib.filter.targetEnabled2(card, player, target);
					});
					return false;
				},
				async cost(event, trigger, player) {
					event.result = await player.chooseTarget({
						prompt: get.prompt(event.skill),
						prompt2: `为${get.translation(trigger.card)}额外指定一个有“刃”的角色为目标`,
						filterTarget: (card, player, target) => {
							return target.hasMark("twlvren") && !trigger.targets.includes(target) && lib.filter.targetEnabled2(trigger.card, player, target);
						},
						ai: (target) => get.effect(target, trigger.card, player)
					}).forResult();
				},
				async content(event, trigger, player) {
					const { targets } = event;
					player.line(targets, trigger.card.nature);
					trigger.targets.addArray(targets);
					for (const target of targets) target.removeMark("twlvren", target.countMark("twlvren"), false);
				}
			},
			add: {
				audio: "twlvren",
				trigger: {
					player: "compare",
					target: "compare"
				},
				filter(event, player) {
					if (player !== event.target && event.iwhile) return false;
					return true;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					const num = 2 * trigger.lose_list.length;
					if (player === trigger.player) {
						trigger.num1 += num;
						if (trigger.num1 > 13) trigger.num1 = 13;
					} else {
						trigger.num2 += num;
						if (trigger.num2 > 13) trigger.num2 = 13;
					}
					game.log(player, "的拼点牌点数+", num);
				}
			}
		}
	},
	twchaofeng: {
		audio: 2,
		enable: ["chooseToUse", "chooseToRespond"],
		hiddenCard(player, name) {
			if (!["sha", "shan"].includes(name)) return false;
			return player.hasCard(function(card) {
				const name2 = get.name(card);
				return (name2 == "sha" || name2 == "shan") && name != name2;
			}, "hs");
		},
		filter(event, player) {
			const names = [];
			if (event.filterCard(get.autoViewAs({ name: "sha" }, "unsure"), player, event)) names.push("shan");
			if (event.filterCard(get.autoViewAs({ name: "shan" }, "unsure"), player, event)) names.push("sha");
			return names.length > 0 && player.hasCard(function(card) {
				return names.includes(get.name(card));
			}, "hs");
		},
		group: "twchaofeng_compare",
		chooseButton: {
			dialog(event, player) {
				var list = [];
				if (event.filterCard({ name: "sha" }, player, event)) {
					list.push([
						"基本",
						"",
						"sha"
					]);
					for (var j of lib.inpile_nature) list.push([
						"基本",
						"",
						"sha",
						j
					]);
				}
				if (event.filterCard({ name: "shan" }, player, event)) list.push([
					"基本",
					"",
					"shan"
				]);
				var dialog = ui.create.dialog("朝凤", [list, "vcard"], "hidden");
				dialog.direct = true;
				return dialog;
			},
			check(button) {
				var player = _status.event.player;
				var card = {
					name: button.link[2],
					nature: button.link[3]
				};
				if (_status.event.getParent().type != "phase" || game.hasPlayer(function(current) {
					return player.canUse(card, current) && get.effect(current, card, player, player) > 0;
				})) switch (button.link[2]) {
					case "shan": return 5;
					case "sha": if (button.link[3] == "fire") return 2.95;
					else if (button.link[3] == "thunder" || button.link[3] == "ice") return 2.92;
					else return 2.9;
				}
				return 0;
			},
			backup(links, player) {
				return {
					audio: "twchaofeng",
					name: links[0][2],
					filterCard(card, player, target) {
						if (lib.skill.twchaofeng_backup.name == "sha") return get.name(card) == "shan";
						else return get.name(card) == "sha";
					},
					selectCard: 1,
					check(card, player, target) {
						return 6 - get.value(card);
					},
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						storage: { twchaofeng: true }
					},
					position: "hs",
					popname: true
				};
			},
			prompt(links, player) {
				var view, use;
				if (links[0][2] == "sha") {
					use = "【闪】";
					view = get.translation(links[0][3] || "") + "【" + get.translation(links[0][2]) + "】";
				} else {
					use = "【杀】";
					view = "【闪】";
				}
				return "将一张" + use + "当做" + view + (_status.event.name == "chooseToUse" ? "使用" : "打出");
			}
		},
		ai: {
			skillTagFilter(player, tag) {
				var name;
				switch (tag) {
					case "respondSha":
						name = "shan";
						break;
					case "respondShan": name = "sha";
				}
				if (!player.countCards("hs", name)) return false;
			},
			order(item, player) {
				if (player && _status.event.type == "phase") {
					var max = 0;
					if (player.countCards("hs", "shan") > 0 && lib.inpile_nature.some((i) => player.getUseValue({
						name: "sha",
						nature: i
					}) > 0)) {
						var temp = get.order({ name: "sha" });
						if (temp > max) max = temp;
					}
					if (max > 0) max += .3;
					return max;
				}
				return 4;
			},
			result: { player: 1 },
			respondSha: true,
			respondShan: true,
			fireAttack: true
		},
		subSkill: { compare: {
			audio: "twchaofeng",
			trigger: { player: "useCardAfter" },
			usable: 2,
			filter(event, player) {
				return event.card?.storage?.twchaofeng;
			},
			async cost(event, trigger, player) {
				event.result = await player.chooseTarget(get.prompt("twchaofeng"), "选择至多三名角色进行拼点，赢的角色视为对所有没赢的角色使用一张无距离和次数限制且不计入次数的火【杀】", [1, 3], (card, player, target) => {
					return player.canCompare(target);
				}).set("ai", function(target) {
					const player = _status.event.player;
					ui.selected.targets.concat([target]);
					const hs = get.event().max;
					let card = {
						name: "sha",
						nature: "fire",
						isCard: true
					}, cache = ai.guessTargetPoints(target, player, null, "10"), max = cache.max, tar = target, eff = -get.attitude(player, target);
					if (target.hasSkill("twlvren")) max += 2 * (ui.selected.targets.length + 1);
					if (target.hasSkill("twchuanshu_effect")) max += 3;
					max = Math.min(13, max);
					cache.max = max;
					for (const cur of ui.selected.targets) {
						const temp = ai.guessTargetPoints(cur, player);
						if (temp.max > max) {
							max = temp.max;
							tar = cur;
						}
					}
					if (hs > max) return (player.canUse(card, target, false) ? get.effect(target, card, player, player) : 0) + eff - 5 + ui.selected.targets.reduce((acc, p) => {
						return acc + (player.canUse(card, p, false) ? get.effect(p, card, player, player) : 0) - get.attitude(player, p);
					}, 0);
					return (tar.canUse(card, player, false) ? get.effect(player, card, tar, player) : 0) + eff - 5 + ui.selected.targets.reduce((acc, p) => {
						return acc + (tar.canUse(card, p, false) ? get.effect(p, card, tar, player) : 0) - get.attitude(player, p);
					}, 0);
				}).set("max", (() => {
					const max = player.getCards("h").reduce((res, card) => {
						const number = get.number(card);
						return Math.max(res, number);
					}, 0);
					if (player.hasSkill("twchuanshu_effect")) return Math.min(13, max + 3);
					return max;
				})()).forResult();
			},
			async content(event, trigger, player) {
				const result = await player.chooseToCompare(event.targets).setContent("chooseToCompareMeanwhile").forResult();
				if (result.winner) {
					var targets = [player].addArray(event.targets).sortBySeat(player);
					targets.remove(result.winner);
					const card = {
						name: "sha",
						nature: "fire",
						isCard: true
					};
					const targetsx = targets.filter(function(target) {
						return result.winner.canUse(card, target, false, false);
					});
					if (targetsx.length) await result.winner.useCard(card, targetsx, "noai").set("addCount", false);
				}
			}
		} }
	},
	twchuanshu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		skillAnimation: true,
		animationColor: "qun",
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addMark("twchuanshu_mark", 1, false);
			target.addSkill("twchuanshu_effect");
			target.markAuto("twchuanshu_effect", [player]);
			player.addSkill("twchuanshu_clear");
			player.markAuto("twchuanshu_clear", [target]);
		},
		ai: {
			order: 7,
			result: { target(player, target) {
				let val = 0;
				if (target.hasSkill("twchaofeng")) val += ai.guessTargetPoints(target).max;
				return val * get.threaten(target);
			} }
		},
		subSkill: {
			mark: { charlotte: true },
			effect: {
				audio: "twchuanshu",
				trigger: {
					player: "compare",
					target: "compare"
				},
				forced: true,
				popup: false,
				charlotte: true,
				mark: true,
				onremove(player, skill) {
					delete player.storage[skill];
					player.clearMark("twchuanshu_mark", false);
				},
				intro: { content(storage, player) {
					var shisyou = player.getStorage("twchuanshu_effect").filter((i) => i.isIn());
					var str = "<li>拼点牌点数+5；";
					if (player.hasMark("twchuanshu_mark")) {
						str += "<li>使用的下一张【杀】对除" + get.translation(shisyou) + "外的角色造成伤害时，此伤害+" + player.countMark("twchuanshu_mark") + "；";
						str += "<li>使用的下一张【杀】造成伤害时，" + get.translation(shisyou) + "摸等同于伤害值+1的牌；";
					}
					str = str.slice(0, -1) + "。";
					return str;
				} },
				filter(event, player, name) {
					if (event.player == player && event.iwhile > 0) return false;
					return (player == event.player ? event.num1 : event.num2) < 13;
				},
				async content(event, trigger, player) {
					game.log(player, "的拼点牌点数+5");
					if (player == trigger.player) trigger.num1 = Math.min(13, trigger.num1 + 5);
					else trigger.num2 = Math.min(13, trigger.num2 + 5);
				},
				group: "twchuanshu_damage"
			},
			damage: {
				charlotte: true,
				trigger: {
					player: ["useCard"],
					source: ["damageBegin1", "damageBegin4"]
				},
				filter(event, player, name) {
					if (name == "useCard") return event.card.name == "sha" && player.hasMark("twchuanshu_mark");
					if (name == "damageBegin1") return event.card?.twchuanshu_mark && !player.getStorage("twchuanshu_effect").includes(event.player);
					return event.card?.twchuanshu_mark && player.getStorage("twchuanshu_effect").some(function(target) {
						return target.isIn();
					});
				},
				forced: true,
				async content(event, trigger, player) {
					const name = event.triggername;
					if (name == "useCard") {
						const num = player.countMark("twchuanshu_mark");
						trigger.card.twchuanshu_mark = num;
						player.removeMark("twchuanshu_mark", num, false);
					} else if (name == "damageBegin1") trigger.num += trigger.card.twchuanshu_mark;
					else {
						const num1 = trigger.card.twchuanshu_mark;
						const targets = player.getStorage("twchuanshu_effect").filter(function(target) {
							return target.isIn();
						});
						if (!targets.length) return;
						if (targets.length == 1) await targets[0].draw(num1 * (trigger.num + 1));
						else await game.asyncDraw(targets, num1 * (trigger.num + 1));
					}
				}
			},
			clear: {
				charlotte: true,
				onremove: true,
				trigger: { player: "phaseBegin" },
				filter(event, player) {
					return player.getStorage("twchuanshu_clear").length;
				},
				forced: true,
				silent: true,
				async content(event, trigger, player) {
					const targets = player.getStorage("twchuanshu_clear");
					for (const target of targets) {
						target.unmarkAuto("twchuanshu_effect", [player]);
						if (!target.getStorage("twchuanshu_effect").length) target.removeSkill("twchuanshu_effect");
					}
					player.removeSkill("twchuanshu_clear");
				}
			}
		}
	},
	twjiange: {
		audio: 2,
		enable: ["chooseToUse", "chooseToRespond"],
		filterCard(card, player) {
			return get.type(card) != "basic";
		},
		usable: 1,
		locked: false,
		viewAs: {
			name: "sha",
			storage: { twjiange: true }
		},
		viewAsFilter(player) {
			if (!player.countCards("hes", (card) => get.type(card) != "basic")) return false;
		},
		position: "hes",
		selectCard() {
			return _status.event.skill == "twjiange" ? 1 : 1e400;
		},
		async precontent(event, trigger, player) {
			if (player != _status.currentPhase) player.when({ player: ["useCard", "respond"] }).filter((evt) => evt.skill == "twjiange").step(async () => await player.draw());
			event.getParent().addCount = false;
		},
		prompt: "将一张非基本牌当杀使用或打出",
		check(card) {
			var val = get.value(card);
			if (_status.event.name == "chooseToRespond") return 1 / Math.max(.1, val);
			return 6 - val;
		},
		ai: {
			order(item, player) {
				var target = _status.currentPhase;
				if (!target || target != player) return 7;
				return 1;
			},
			respondSha: true,
			skillTagFilter(player) {
				if (!player.countCards("hes", (card) => get.type(card) != "basic")) return false;
			}
		},
		mod: {
			targetInRange(card) {
				if (card.storage?.twjiange) return true;
			},
			cardUsable(card, player, num) {
				if (card.storage?.twjiange) return 1e400;
			}
		}
	},
	twxiawang: {
		audio: 2,
		trigger: { global: "damageEnd" },
		filter(event, player) {
			if (!event.source || get.distance(player, event.player) > 1 || !player.canUse("sha", event.source, false, false)) return false;
			return player.hasUsableCard("sha", "use");
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			player.chooseToUse({
				filterCard(card, player, event) {
					if (get.name(card) !== "sha") return false;
					return lib.filter.filterCard.apply(this, arguments);
				},
				prompt: `侠望：是否对${get.translation(trigger.source)}使用一张杀？`,
				filterTarget(card, player, target) {
					if (target !== _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) return false;
					return lib.filter.filterTarget.apply(this, arguments);
				}
			}).set("logSkill", "twxiawang").set("complexSelect", true).set("sourcex", trigger.source);
			player.addTempSkill("twxiawang_damage");
		},
		subSkill: { damage: {
			trigger: { player: "useCardAfter" },
			forced: true,
			popup: false,
			charlotte: true,
			filter(event, player) {
				if (event.card.name != "sha") return false;
				if (event.getParent(2).name != "twxiawang") return false;
				if (!player.hasHistory("sourceDamage", (evt) => evt.card == event.card)) return false;
				return lib.phaseName.some((phase) => {
					return event.getParent(phase)?.name === phase;
				});
			},
			async content(event, trigger, player) {
				player.removeSkill(event.name);
				for (const phase of lib.phaseName) {
					const evt = event.getParent(phase);
					if (evt?.name === phase) {
						const name = get.translation(phase);
						game.log(player, "令", _status.currentPhase, `结束了${name}`);
						player.line(_status.currentPhase, "thunder");
						evt.skipped = true;
					}
				}
			}
		} }
	},
	twgongge: {
		audio: 3,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (!event.isFirstTarget || !event.targets) return false;
			return get.tag(event.card, "damage");
		},
		usable: 1,
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget(get.prompt2(event.name.slice(0, -5)), (card, player, target) => {
				return _status.event.getTrigger().targets.includes(target);
			}).set("ai", (target) => {
				var player = _status.event.player;
				var trigger = _status.event.getTrigger();
				get.attitude(player, target);
				var damageNum = trigger.getParent().baseDamage;
				var map = trigger.getParent().customArgs, id = target.playerid;
				if (map[id]) {
					if (typeof map[id].baseDamage == "number") damageNum = map[id].baseDamage;
					if (typeof map[id].extraDamage == "number") damageNum += map[id].extraDamage;
				}
				if (target.hasSkillTag("filterDamage", null, {
					player: trigger.player,
					card: trigger.card
				})) damageNum = 1;
				var num = target.getSkills(null, false, false).filter(function(skill) {
					var info = get.info(skill);
					return info && !info.charlotte;
				}).length + 1;
				var list = [
					0,
					0,
					0
				];
				var player = _status.event.player;
				list[0] = num;
				list[1] = get.effect(target, { name: "guohe_copy2" }, player, player) > 0 ? target.hp - damageNum < player.hp ? num : num - Math.min(player.getCards("he"), num - 1) : 0;
				if (_status.event.yimie(trigger, player, target, damageNum)) list[2] = (get.recoverEffect(target, player, player) > get.damageEffect(target, player, player) ? Math.min(num - 1, target.getDamagedHp()) : num - 1) * 2;
				return Math.max.apply(Math, list);
			}).set("yimie", (trigger, player, target, damageNum) => {
				var hit = true;
				var att = get.attitude(player, target);
				if (get.type(trigger.card) == "trick" && trigger.player.countCards("hs", { name: "wuxie" })) hit = false;
				if (trigger.card.name == "huogong" && trigger.player.countCards("h", (card) => {
					var list = [];
					for (var i of player.getCards("h")) list.push(get.suit(i));
					return !list.includes(get.suit(card));
				})) hit = false;
				var key;
				switch (trigger.card.name) {
					case "sha":
					case "wanjian":
						key = ["shan"];
						break;
					case "juedou":
					case "nanman":
					case "jiedao":
						key = ["sha"];
						break;
					default: key = [];
				}
				if (get.type(trigger.card) == "trick") key.push("wuxie");
				key.push("caochuan");
				get.recoverEffect(target, player, player);
				var bool2 = att > 0 && !hit || target.countCards("hs", { name: key }) && !trigger.getParent().directHit.includes(target) ? 1 : -1;
				if (att <= 0 && target.hp - damageNum > 0) return false;
				return bool2 && att != 0;
			}).forResult();
		},
		async content(event, trigger, player) {
			const { targets: [target] } = event;
			const num = target.getSkills(null, false, false).filter((skill) => {
				const info = get.info(skill);
				return info && !info.charlotte;
			}).length + 1;
			event.num = num;
			const list = [];
			const choiceList = [
				`摸${get.cnNumber(num)}张牌，若${get.translation(target)}响应此牌，则你跳过下个摸牌阶段`,
				`弃置${get.translation(target)}${get.cnNumber(num)}张牌，此牌结算完毕后，若${get.translation(target)}的体力值不小于你，你交给其${get.cnNumber(num - 1)}张牌`,
				`令此牌对${get.translation(target)}造成的伤害+${num - 1}，此伤害结算完成后，其回复等量的体力值`
			];
			list.push("摸牌");
			if (target.countDiscardableCards(player, "he")) list.push("拆牌");
			else choiceList[1] = "<span style=\"opacity:0.5\">" + choiceList[1] + "</span>";
			list.push("加伤");
			const { control } = await player.chooseControl(list).set("prompt", "攻阁：请选择一项（" + get.translation(target) + "对应X值：" + (num - 1) + "）").set("ai", () => _status.event.choice).set("choice", (function() {
				var att = get.attitude(player, target);
				var damageNum = trigger.getParent().baseDamage;
				var map = trigger.getParent().customArgs, id = target.playerid;
				if (map[id]) {
					if (typeof map[id].baseDamage == "number") damageNum = map[id].baseDamage;
					if (typeof map[id].extraDamage == "number") damageNum += map[id].extraDamage;
				}
				if (target.hasSkillTag("filterDamage", null, {
					player: trigger.player,
					card: trigger.card
				})) damageNum = 1;
				var yimie = function() {
					if (damageNum == 1) return false;
					var hit = true;
					if (get.type(trigger.card) == "trick" && trigger.player.countCards("hs", { name: "wuxie" })) hit = false;
					if (trigger.card.name == "huogong" && trigger.player.countCards("h", function(card) {
						var list = [];
						for (var i of player.getCards("h")) list.push(get.suit(i));
						return !list.includes(get.suit(card));
					})) hit = false;
					var key;
					switch (trigger.card.name) {
						case "sha":
						case "wanjian":
							key = ["shan"];
							break;
						case "juedou":
						case "nanman":
						case "jiedao":
							key = ["sha"];
							break;
						default: key = [];
					}
					key.push("caochuan");
					get.recoverEffect(target, player, player);
					var bool2 = att > 0 && !hit || target.countCards("hs", { name: key }) && !trigger.getParent().directHit.includes(target) ? 1 : -1;
					if (att <= 0 && target.hp - damageNum > 0) return false;
					return bool2 && att != 0;
				};
				if (yimie()) return "加伤";
				if (list.includes("拆牌") && get.effect(target, { name: "guohe_copy2" }, player, player) > 0 && target.hp - damageNum < player.hp) return "拆牌";
				return "摸牌";
			})()).set("choiceList", choiceList).forResult();
			game.log(player, "选择了", "#y" + control);
			switch (control) {
				case "摸牌": {
					await player.draw(num);
					player.addTempSkill("twgongge_buff1");
					const evt = {
						card: trigger.card,
						target
					};
					player.storage.twgongge_buff1 = evt;
					break;
				}
				case "拆牌": {
					await player.discardPlayerCard(num, target, "he", true);
					player.addTempSkill("twgongge_buff2");
					const evt = {
						card: trigger.card,
						target,
						num: num - 1
					};
					player.storage.twgongge_buff2 = evt;
					break;
				}
				case "加伤": {
					player.addTempSkill("twgongge_buff3");
					const evt = {
						card: trigger.card,
						target,
						num: num - 1
					};
					player.storage.twgongge_buff3 = evt;
					break;
				}
			}
		},
		subSkill: {
			buff1: {
				charlotte: true,
				onremove: true,
				trigger: { global: ["useCard", "respond"] },
				filter(event, player) {
					if (player.skipList.includes("phaseDraw")) return false;
					if (!Array.isArray(event.respondTo) || player != event.respondTo[0]) return false;
					var evt = player.storage.twgongge_buff1;
					if (evt.target == event.player && evt.card == event.respondTo[1]) return true;
					return false;
				},
				direct: true,
				popup: false,
				async content(event, trigger, player) {
					player.skip("phaseDraw");
					game.log(player, "跳过了下个", "#g摸牌阶段");
					player.addTempSkill("twgongge_buff1_mark", "phaseDrawSkipped");
				}
			},
			buff2: {
				charlotte: true,
				onremove: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					if (!player.countCards("he")) return false;
					const evt = player.storage.twgongge_buff2;
					return evt.card == event.card && evt.target.isIn() && evt.target.hp >= player.hp;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const evt = player.storage.twgongge_buff2;
					const { target } = evt;
					const num = Math.min(evt.num, player.countCards("he"));
					await player.chooseToGive("he", target, `攻阁：交给${get.translation(target)}${get.cnNumber(num)}张牌`, num, true);
				}
			},
			buff3: {
				charlotte: true,
				onremove: true,
				trigger: {
					source: "damageBegin1",
					player: "useCardAfter"
				},
				filter(event, player) {
					if (!event.card) return false;
					var evt = player.storage.twgongge_buff3;
					if (evt.card == event.card && evt.target.isIn() && (event.name == "useCard" || event.player == evt.target)) return true;
					return false;
				},
				direct: true,
				popup: false,
				async content(event, trigger, player) {
					const evt = player.storage.twgongge_buff3;
					if (trigger.name === "damage") trigger.num += evt.num;
					else if (evt.target.isIn()) evt.target.recover(evt.num);
				}
			},
			buff1_mark: {
				mark: true,
				charlotte: true,
				intro: { content: "跳过下一个摸牌阶段" }
			}
		}
	},
	twsuizheng: {
		audio: 3,
		trigger: {
			global: "phaseBefore",
			player: "enterGame"
		},
		filter(event, player) {
			return game.hasPlayer((current) => current !== player) && (event.name !== "phase" || game.phaseNumber === 0);
		},
		forced: true,
		logAudio: () => 1,
		async content(event, trigger, player) {
			const result = await player.chooseTarget({
				prompt: "请选择【随征】的目标",
				prompt2: lib.translate.twsuizheng_info,
				filterTarget: lib.filter.notMe,
				forced: true,
				ai: (target) => {
					const currentPlayer = _status.event.player;
					return Math.max(1 + get.attitude(currentPlayer, target) * get.threaten(target), Math.random());
				}
			}).forResult();
			if (!result.bool) return;
			const target = result.targets[0];
			player.line(target);
			game.log(player, "选择了", target, "作为", "“随征”角色");
			player.markAuto("twsuizheng", [target]);
			player.addSkill("twsuizheng_draw");
			player.addSkill("twsuizheng_xianfu");
		},
		ai: { expose: .3 },
		intro: { content: "已选择$为“随征”角色" },
		subSkill: {
			draw: {
				charlotte: true,
				audio: "twsuizheng3.mp3",
				trigger: { global: "damageSource" },
				filter(event, player) {
					return player.getStorage("twsuizheng").includes(event.source);
				},
				forced: true,
				logTarget: "source",
				async content(event, trigger, player) {
					await player.draw();
				}
			},
			xianfu: {
				audio: "twsuizheng2.mp3",
				trigger: { global: "damageEnd" },
				filter(event, player) {
					return player.getStorage("twsuizheng").includes(event.player) && event.player.isIn();
				},
				forced: true,
				charlotte: true,
				logTarget: "player",
				async content(event, trigger, player) {
					if ((await player.chooseToDiscard({
						selectCard: 2,
						prompt: "随征：弃置两张基本牌",
						prompt2: `若你弃牌，你令${get.translation(trigger.player)}回复1点体力；或点击“取消”失去1点体力，令${get.translation(trigger.player)}获得一张【杀】或【决斗】`,
						filterCard: { type: "basic" },
						ai: (card) => {
							if (_status.event.refuse) return -1;
							return 6 - get.value(card);
						}
					}).set("refuse", get.attitude(player, trigger.player) <= 0 || get.effect(player, { name: "losehp" }) >= 0).forResult()).bool) {
						await trigger.player.recover();
						return;
					}
					const loseHpEvent = player.loseHp();
					const card = get.cardPile((card) => card.name === "sha" || card.name === "juedou");
					const gainEvent = card ? trigger.player.gain({
						cards: [card],
						animate: "gain2"
					}) : null;
					await loseHpEvent;
					if (gainEvent) await gainEvent;
				}
			}
		}
	},
	twtuidao: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			const targets = player.getStorage("twsuizheng");
			if (!targets.length) return false;
			return targets.some((target) => target.hp <= 2 || !target.isIn());
		},
		check(event, player) {
			const targets = player.getStorage("twsuizheng");
			let val = 0;
			for (const target of targets) if (target.hp <= 2 && target.isIn()) val -= get.attitude(player, target);
			else if (!target.isIn()) val += 6;
			return val > 0;
		},
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const list1 = ["equip3", "equip4"].map((i) => get.translation(i));
			const list2 = [
				"basic",
				"trick",
				"equip"
			].map((i) => get.translation(i));
			const currentTargets = player.getStorage("twsuizheng");
			const translatedTargets = get.translation(currentTargets);
			const targetText = currentTargets.length ? `与${translatedTargets}` : translatedTargets;
			const buttonResult = await player.chooseButton({
				selectButton: 2,
				forced: true,
				createDialog: [
					`颓盗：废除你${targetText}的一个坐骑栏废除并选择一个类别`,
					"坐骑栏",
					[list1, "tdnodes"],
					"类别",
					[list2, "tdnodes"]
				],
				filterButton: (button) => {
					const list = _status.event.list;
					const link = button.link;
					if (ui.selected.buttons.length) {
						const selectedLink = ui.selected.buttons[0].link;
						if (list.includes(selectedLink) === list.includes(link)) return false;
					}
					return true;
				},
				ai: (button) => {
					const currentPlayer = _status.event.player;
					const list = _status.event.list;
					const link = button.link;
					if (list.includes(link)) {
						if (currentPlayer.hasDisabledSlot(4)) return "攻击马";
						if (currentPlayer.hasDisabledSlot(3)) return "防御马";
						return "攻击马";
					}
					const targets = currentPlayer.getStorage("twsuizheng");
					for (const target of targets) {
						if (!target.isIn()) continue;
						const counts = [
							0,
							0,
							0
						];
						const types = [
							"basic",
							"trick",
							"equip"
						].map((i) => get.translation(i));
						for (const card of target.getCards("he")) counts[types.indexOf(get.translation(get.type2(card)))]++;
						return types[counts.indexOf(Math.max(...counts))];
					}
					return 1 + Math.random();
				}
			}).set("list", list1).forResult();
			if (!buttonResult.links[0].includes("马")) buttonResult.links.reverse();
			const subtype = buttonResult.links[0] === "防御马" ? "equip3" : "equip4";
			const type = {
				基本: "basic",
				锦囊: "trick",
				装备: "equip"
			}[buttonResult.links[1]];
			await player.disableEquip({ slots: [subtype] });
			const targets = player.getStorage("twsuizheng");
			for (const target of targets) {
				if (target?.isIn()) {
					await target.disableEquip({ slots: [subtype] });
					const cards = target.getCards("he", (card) => get.type2(card) === type);
					event.gainners = cards;
					await player.gain({
						cards,
						source: target,
						animate: "give"
					});
					continue;
				}
				const cards = [];
				for (let i = 0; i < 2; i++) {
					const card = get.cardPile2((card) => !cards.includes(card) && get.type2(card) === type);
					if (!card) break;
					cards.push(card);
				}
				event.gainners = cards;
				await player.gain({
					cards,
					animate: "gain2"
				});
			}
			const targetResult = await player.chooseTarget({
				prompt: "请重新选择【随征】目标",
				forced: true,
				filterTarget: (_card, player, target) => !player.getStorage("twsuizheng").includes(target),
				ai: (target) => {
					const player = _status.event.player;
					return Math.max(1 + get.attitude(player, target) * get.threaten(target), Math.random());
				}
			}).forResult();
			if (!targetResult.bool) return;
			const target = targetResult.targets[0];
			player.line(target);
			game.log(player, "选择了", target, "作为", "“随征”角色");
			delete player.storage.twsuizheng;
			player.markAuto("twsuizheng", [target]);
		},
		ai: { combo: "twsuizheng" }
	},
	twqianju: {
		audio: "xinqingxi1.mp3",
		trigger: { source: "damageSource" },
		filter(event, player) {
			return get.distance(player, event.player) <= 1 && player.countCards("e") < 5;
		},
		forced: true,
		usable: 1,
		async content(event, trigger, player) {
			const card = get.cardPile((card) => {
				return get.type(card) === "equip" && player.canEquip(card);
			});
			if (card) {
				player.$gain2(card);
				game.delayx();
				player.equip(card);
			}
		},
		mod: { globalFrom(from, to, distance) {
			return distance - from.countCards("e");
		} }
	},
	twqingxi: {
		audio: "xinqingxi2.mp3",
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card.name === "sha" && player.getHistory("useCard", (evt) => evt.card.name === "sha").indexOf(event.getParent()) === 0;
		},
		check(event, player) {
			return true;
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const target = trigger.target;
			let index = 0;
			if (target.hasCards("e")) {
				const goon = get.attitude(target, player) > 0;
				index = (await target.chooseControl({
					choiceList: [`令${get.translation(player)}摸${get.cnNumber(Math.max(1, player.countCards("e")))}张牌，且此【杀】不可被响应`, `弃置装备区中的所有牌并弃置${get.translation(player)}装备区等量的牌，此【杀】造成的伤害+1`],
					ai: () => goon || player.hp > 2 ? 0 : 1
				}).forResult()).index;
			}
			if (index === 0) {
				const drawEvent = player.draw(Math.max(1, player.countCards("e")));
				trigger.getParent().directHit.add(target);
				game.log(trigger.card, "不可被", target, "响应");
				await drawEvent;
				return;
			}
			const num = target.countCards("e");
			await target.discard({ cards: target.getCards("e") });
			await target.discardPlayerCard({
				target: player,
				position: "e",
				selectButton: num,
				forced: true
			});
			const map = trigger.customArgs;
			const id = target.playerid;
			if (!map[id]) map[id] = {};
			if (!map[id].extraDamage) map[id].extraDamage = 0;
			map[id].extraDamage++;
			game.log(trigger.card, "对", target, "造成的伤害+1");
			await game.delayx();
		}
	},
	twzaoli: {
		audio: "zaoli",
		trigger: { player: "phaseUseBegin" },
		init(player) {
			if (player.isPhaseUsing()) {
				const hs = player.getCards("h");
				player.getHistory("gain", (evt) => {
					hs.removeArray(evt.cards);
				});
				if (hs.length) player.addGaintag(hs, "twzaoli");
			}
		},
		filter(event, player) {
			return player.hasCards("he");
		},
		forced: true,
		group: "twzaoli_mark",
		async content(event, trigger, player) {
			let chosenCards = [];
			if (player.hasCards("h", (card) => get.type(card) !== "equip")) chosenCards = (await player.chooseCard({
				position: "h",
				selectCard: [1, 1e400],
				forced: true,
				prompt: "躁厉：请选择至少一张非装备手牌，你弃置这些牌和所有装备牌",
				filterCard: (card, player) => get.type(card) !== "equip" && lib.filter.cardDiscardable(card, player, "twzaoli"),
				allowChooseAll: true,
				ai: (card) => {
					if (!card.hasGaintag("twzaoli_temp")) return 5 - get.value(card);
					return 1;
				}
			}).forResult()).cards || [];
			const cards = player.getCards("he", { type: "equip" });
			const subtypes = [];
			event.subtype = subtypes.addArray(cards.map((card) => get.subtype(card)));
			cards.addArray(chosenCards);
			if (cards.length) await player.discard({ cards });
			event.cards = cards;
			await player.draw(cards.length);
			let num = 0;
			for (const subtype of subtypes) {
				const card = get.cardPile2((card) => get.type(card) === "equip" && get.subtype(card) === subtype);
				if (card) {
					num++;
					player.$gain2(card);
					await game.delayx();
					await player.equip(card);
				}
			}
			if (num <= 2) return;
			await player.loseHp();
		},
		onremove(player) {
			player.removeGaintag("twzaoli");
		},
		mod: { cardEnabled2(card, player) {
			if (player.isPhaseUsing() && get.itemtype(card) === "card" && card.hasGaintag("twzaoli")) return false;
		} },
		subSkill: { mark: {
			trigger: { player: [
				"phaseUseBegin",
				"phaseUseAfter",
				"phaseAfter"
			] },
			filter(event, player) {
				return player.hasCards("h");
			},
			direct: true,
			firstDo: true,
			async content(event, trigger, player) {
				if (event.triggername === "phaseUseBegin") {
					const hs = player.getCards("h");
					player.getHistory("gain", (evt) => {
						hs.removeArray(evt.cards);
					});
					if (hs.length) player.addGaintag(hs, "twzaoli");
				} else player.removeGaintag("twzaoli");
			}
		} }
	},
	twjimeng: {
		audio: "jimeng",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer((current) => current.hasGainableCards(player, "he"));
		},
		filterTarget(card, player, target) {
			return target !== player && target.hasGainableCards(player, "hej");
		},
		async content(event, trigger, player) {
			const target = event.target;
			await player.gainPlayerCard({
				target,
				position: "hej",
				forced: true
			});
			let cards = player.getCards("he");
			if (!cards.length) return;
			if (cards.length > 1) {
				const result = await player.chooseCard({
					prompt: `交给${get.translation(target)}一张牌`,
					position: "he",
					forced: true
				}).forResult();
				if (!result.bool) return;
				cards = result.cards;
			}
			await player.give(cards, target);
			if (target.hp < player.hp) return;
			await player.draw();
		},
		ai: {
			order: 8,
			result: {
				player(player, target) {
					return target.hp >= player.hp ? 1 : 0;
				},
				target(player, target) {
					return get.effect(target, { name: "shunshou" }, player, target) / 10;
				}
			}
		}
	},
	twgongsun: {
		audio: "gongsun",
		trigger: { player: "phaseUseBegin" },
		locked: true,
		filter(event, player) {
			return game.hasPlayer((current) => player.inRange(current));
		},
		async cost(event, trigger, player) {
			const result = await player.chooseButtonTarget({
				createDialog: ["共损：选择一名攻击范围内的其他角色，封印一种花色", [lib.suit.map((suit) => {
					return [
						"",
						"",
						`lukai_${suit}`
					];
				}), "vcard"]],
				filterTarget(card, player, target) {
					return player != target && player.inRange(target);
				},
				forced: true,
				ai1(button) {
					return Math.random();
				},
				ai2(target) {
					const player = get.player();
					return -get.attitude(player, target) * (1 + target.countCards("h"));
				}
			}).forResult();
			if (!result?.bool || !result.links?.length || !result.targets?.length) return;
			event.result = {
				bool: true,
				targets: result.targets,
				cost_data: result.links[0][2]
			};
		},
		async content(event, trigger, player) {
			const target = event.targets[0], suit = event.cost_data.slice(6), skill = `${event.name}_shadow`;
			player.popup(suit + 2, "soil");
			game.log(player, "选择了", suit + 2);
			player.addTempSkill(skill, { player: ["phaseBegin", "die"] });
			player.markAuto(skill, [[target, suit]]);
		},
		subSkill: {
			shadow: {
				marktext: "损",
				onremove: true,
				intro: { content(shadow) {
					if (!shadow?.length) return "无效果";
					return shadow.map((list) => `${get.translation(list[0])}：${get.translation(list[1])}`).join("<br>");
				} },
				global: "twgongsun_shadow2"
			},
			shadow2: { mod: {
				cardEnabled(card, player) {
					const suits = [];
					game.countPlayer((current) => {
						const list = current.getStorage("twgongsun_shadow");
						if (!list?.length) return false;
						list.forEach((info) => {
							if (info[0] == player || current == player) suits.add(info[1]);
						});
					});
					const hs = player.getCards("h", (card) => suits.includes(get.suit(card, player))), cards = [card];
					if (card.cards && Array.isArray(card.cards)) cards.addArray(card.cards);
					if (cards.containsSome(...hs)) return false;
				},
				cardRespondable(card, player) {
					return lib.skill.twgongsun_shadow2.mod.cardEnabled.apply(this, arguments);
				},
				cardSavable(card, player) {
					return lib.skill.twgongsun_shadow2.mod.cardEnabled.apply(this, arguments);
				},
				cardDiscardable(card, player) {
					const suits = [];
					game.countPlayer((current) => {
						const list = current.getStorage("twgongsun_shadow");
						if (!list?.length) return false;
						list.forEach((info) => {
							if (info[0] == player || current == player) suits.add(info[1]);
						});
					});
					if (suits.includes(get.suit(card, player))) return false;
				}
			} }
		}
	},
	twgongsun_shadow: {
		global: "twgongsun_shadow2",
		sourceSkill: "twgongsun",
		init(player, skill) {
			if (!player.storage[skill]) player.storage[skill] = [];
		},
		marktext: "损",
		onremove: true,
		intro: { content(shadow) {
			var str = "";
			for (var i = 0; i < shadow.length; i++) {
				if (i > 0) str += "<br>";
				str += get.translation(shadow[i][0]);
				str += "：";
				str += get.translation(shadow[i][1]);
			}
			return str;
		} },
		mod: {
			cardEnabled(card, player) {
				var list = player.storage.twgongsun_shadow;
				for (var i = 0; i < list.length; i++) if (list[i][1] == card.suit) return false;
			},
			cardRespondable(card, player) {
				var list = player.storage.twgongsun_shadow;
				for (var i = 0; i < list.length; i++) if (list[i][1] == card.suit) return false;
			},
			cardSavable(card, player) {
				var list = player.storage.twgongsun_shadow;
				for (var i = 0; i < list.length; i++) if (list[i][1] == card.suit) return false;
			},
			cardDiscardable(card, player) {
				var list = player.storage.twgongsun_shadow;
				for (var i = 0; i < list.length; i++) if (list[i][1] == card.suit) return false;
			}
		}
	},
	twgongsun_shadow2: { mod: {
		cardEnabled(card, player) {
			if (game.hasPlayer(function(current) {
				var list = current.storage.twgongsun_shadow;
				if (!list) return false;
				for (var i = 0; i < list.length; i++) if (list[i][0] == player && list[i][1] == card.suit) return true;
				return false;
			})) return false;
		},
		cardSavable(card, player) {
			if (game.hasPlayer(function(current) {
				var list = current.storage.twgongsun_shadow;
				if (!list) return false;
				for (var i = 0; i < list.length; i++) if (list[i][0] == player && list[i][1] == card.suit) return true;
				return false;
			})) return false;
		},
		cardRespondable(card, player) {
			if (game.hasPlayer(function(current) {
				var list = current.storage.twgongsun_shadow;
				if (!list) return false;
				for (var i = 0; i < list.length; i++) if (list[i][0] == player && list[i][1] == card.suit) return true;
				return false;
			})) return false;
		},
		cardDiscardable(card, player) {
			if (game.hasPlayer(function(current) {
				var list = current.storage.twgongsun_shadow;
				if (!list) return false;
				for (var i = 0; i < list.length; i++) if (list[i][0] == player && list[i][1] == card.suit) return true;
				return false;
			})) return false;
		}
	} },
	twzhengjian: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame"
		},
		forced: true,
		locked: false,
		filter(event, player) {
			if (event.name === "phase" && game.phaseNumber !== 0) return false;
			return !player.hasSkill("twzhengjian_eff0") && !player.hasSkill("twzhengjian_eff1");
		},
		async content(event, trigger, player) {
			const result = await player.chooseControl({
				prompt: "征建：请选择一种效果",
				choiceList: ["令“出牌阶段内未使用过非基本牌”的其他角色受到惩罚", "令“出牌阶段内未得到过牌”的其他角色受到惩罚"],
				ai: () => Math.random() <= .5 ? 0 : 1
			}).forResult();
			player.addSkill(`twzhengjian_eff${result.index}`);
			game.log(player, "获得了", "#g【征建】", "的", `#y效果${get.cnNumber(result.index + 1, true)}`);
			await game.delayx();
		},
		onremove: true,
		subSkill: {
			eff0: {
				audio: "twzhengjian",
				trigger: { global: "phaseUseEnd" },
				forced: true,
				charlotte: true,
				marktext: "建",
				mark: true,
				filter(event, player) {
					if (event.player === player || event._twzhengjian || !event.player.isIn()) return false;
					if (event.player.hasHistory("useCard", (evt) => evt.getParent("phaseUse") === event && get.type(evt.card) !== "basic")) return false;
					return player.storage.twzhengjian || event.player.hasCards("he");
				},
				logTarget: "player",
				async content(event, trigger, player) {
					trigger._twzhengjian = true;
					const target = trigger.player;
					let result;
					if (player.storage.twzhengjian) result = await player.chooseBool({
						prompt: `征建：是否对${get.translation(target)}造成1点伤害？`,
						ai: () => _status.event.goon
					}).set("goon", get.damageEffect(target, player, _status.event.player) > 0).forResult();
					else result = await target.chooseCard({
						position: "he",
						forced: true,
						prompt: `交给${get.translation(player)}一张牌`
					}).forResult();
					if (result.bool) {
						if (result.cards?.length) {
							const giveEvent = target.give(result.cards, player);
							giveEvent.type = "twzhengjian";
							await giveEvent;
						} else await target.damage();
					}
					if ((await player.chooseBool({
						prompt: "是否变更【征建】的效果？",
						ai: () => Math.random() > .5
					}).forResult()).bool) {
						player.removeSkill("twzhengjian_eff0");
						player.addSkill("twzhengjian_eff1");
						game.log(player, "将", "#g【征建】", "的效果变更为", "#y效果二");
					}
				},
				intro: { content(storage, player) {
					if (player.storage.twzhengjian) return "其他角色的出牌阶段结束时，若其本阶段内未使用过非基本牌，则你可对其造成1点伤害，然后你可失去此效果并获得〖征建〗的效果二。";
					return "其他角色的出牌阶段结束时，若其本阶段内未使用过非基本牌，则其须交给你一张牌，然后你可失去此效果并获得〖征建〗的效果二。";
				} }
			},
			eff1: {
				audio: "twzhengjian",
				trigger: { global: "phaseUseEnd" },
				forced: true,
				charlotte: true,
				marktext: "征",
				mark: true,
				filter(event, player) {
					if (event.player === player || event._twzhengjian || !event.player.isIn()) return false;
					if (event.player.hasHistory("gain", (evt) => evt.getParent("phaseUse") === event)) return false;
					return player.storage.twzhengjian || event.player.hasCards("he");
				},
				logTarget: "player",
				async content(event, trigger, player) {
					trigger._twzhengjian = true;
					const target = trigger.player;
					let result;
					if (player.storage.twzhengjian) result = await player.chooseBool({
						prompt: `征建：是否对${get.translation(target)}造成1点伤害？`,
						ai: () => _status.event.goon
					}).set("goon", get.damageEffect(target, player, _status.event.player) > 0).forResult();
					else result = await target.chooseCard({
						position: "he",
						forced: true,
						prompt: `交给${get.translation(player)}一张牌`
					}).forResult();
					if (result.bool) {
						if (result.cards?.length) {
							const giveEvent = target.give(result.cards, player);
							giveEvent.type = "twzhengjian";
							await giveEvent;
						} else await target.damage();
					}
					if ((await player.chooseBool({
						prompt: "是否变更【征建】的效果？",
						ai: () => Math.random() > .5
					}).forResult()).bool) {
						player.removeSkill("twzhengjian_eff1");
						player.addSkill("twzhengjian_eff0");
						game.log(player, "将", "#g【征建】", "的效果变更为", "#y效果一");
					}
				},
				intro: { content(storage, player) {
					if (player.storage.twzhengjian) return "其他角色的出牌阶段结束时，若其本阶段内未得到过牌，则你可对其造成1点伤害，然后你可失去此效果并获得〖征建〗的效果一。";
					return "其他角色的出牌阶段结束时，若其本阶段内未得到过牌，则其须交给你一张牌，然后你可失去此效果并获得〖征建〗的效果一。";
				} }
			}
		}
	},
	twzhongchi: {
		audio: 2,
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter"
		},
		forced: true,
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		filter(event, player) {
			if (player.storage.twzhengjian || !player.hasSkill("twzhengjian", null, null, false) || !event.getg(player).length) return false;
			const num1 = game.countPlayer2();
			const list = [];
			player.getAllHistory("gain", (evt) => {
				if (evt.type === "twzhengjian") list.add(evt.source);
			});
			return list.length >= Math.ceil(num1 / 2);
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recover(2);
			player.addSkill("twzhongchi_effect");
			player.storage.twzhengjian = true;
			await game.delayx();
		},
		subSkill: { effect: {
			audio: "twzhongchi",
			mark: true,
			marktext: "斥",
			intro: { content: "受到渠道为【杀】的伤害+1" },
			trigger: { player: "damageBegin1" },
			forced: true,
			filter(event, player) {
				return event.card && event.card.name === "sha";
			},
			async content(event, trigger, player) {
				trigger.num++;
			}
		} },
		ai: { combo: "twzhengjian" }
	},
	twzhenxi: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			const { target } = event;
			return event.card.name == "sha" && (target.countDiscardableCards(player, "h") || player.canMoveCard(null, true, target, game.filterPlayer((i) => i != target)));
		},
		usable: 1,
		async cost(event, trigger, player) {
			const { target } = trigger;
			const str = get.translation(target);
			const list = [`弃置${str}${get.cnNumber(get.distance(player, target))}张手牌`, `将${str}装备区或判定区内的一张牌移动到另一名角色的对应区域内`];
			const choices = [];
			if (target.countDiscardableCards(player, "h")) choices.push("选项一");
			else list[0] = "<span style=\"opacity:0.5\">" + list[0] + "</span>";
			if (player.canMoveCard(null, true, target, game.filterPlayer((i) => i != target))) choices.push("选项二");
			else list[1] = "<span style=\"opacity:0.5\">" + list[1] + "</span>";
			if (choices.length == 2 && (target.hp > player.hp || target.isMaxHp())) {
				list.push("背水！依次执行以上两项");
				choices.push("背水！");
			}
			choices.push("cancel2");
			const { control } = await player.chooseControl(choices).set("choiceList", list).set("prompt", get.prompt(event.skill, target)).set("ai", () => {
				const player = _status.event.player, target = _status.event.getTrigger().target;
				let eff1 = 0, eff2 = 0;
				var choices = _status.event.controls.slice(0);
				if (choices.includes("选项一")) eff1 = -get.distance(player, target) * get.attitude(player, target);
				if (choices.includes("选项二")) {
					var equip = 0, judge = 0, att = get.attitude(player, target);
					var es = target.getCards("e"), js = target.getCards("j");
					for (var i of es) {
						var val = get.value(i);
						if (att > 0) {
							if (val <= Math.min(0, equip) && game.hasPlayer(function(current) {
								return current != target && current.canEquip(i) && get.effect(current, i, player, player) > 0;
							})) equip = val;
						} else if (val > Math.max(0, equip) && game.hasPlayer(function(current) {
							return current != target && current.canEquip(i) && get.effect(current, i, player, player) > 0;
						})) equip = val;
					}
					for (var i of js) {
						var card = { name: i.viewAs || i.name };
						if (get.effect(target, card, player, player) < 0) game.countPlayer(function(current) {
							if (current != target && current.canAddJudge(i)) {
								var eff = get.effect(current, card, player, player);
								judge = Math.max(eff, judge);
							}
						});
					}
					eff2 = Math.max(-equip * att, judge);
				}
				if (eff1 > 0) {
					if (eff2 > 0) {
						if (choices.includes("背水！")) return "背水！";
						else if (eff2 >= eff1) return "选项二";
					}
					return "选项一";
				} else if (eff2 > 0) return "选项二";
				return "cancel2";
			}).forResult();
			event.result = {
				bool: control !== "cancel2",
				cost_data: control
			};
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const { target } = trigger, { cost_data: control } = event;
			if (control != "选项二" && target.countDiscardableCards(player, "h")) await player.discardPlayerCard(target, true, "h", get.distance(player, target));
			if (control == "选项一") return;
			if (control != "选项一" && player.canMoveCard(null, true, target, game.filterPlayer((i) => i != target))) await player.moveCard(true, target, game.filterPlayer((i) => i != target));
		},
		ai: {
			unequip_ai: true,
			skillTagFilter(player, tag, arg) {
				if (!arg || !arg.name || arg.name != "sha") return false;
				if (player.storage.counttrigger?.twzhenxi) return false;
				if (!arg.target) return false;
				const card = arg.target.getEquip(2);
				return card && get.value(card) > 0 && game.hasPlayer((current) => current != arg.target && current.canEquip(card) && get.effect(current, card, player, player) > 0);
			}
		}
	},
	twyangshi: {
		audio: 2,
		trigger: { player: "damageEnd" },
		forced: true,
		async content(event, trigger, player) {
			if (game.hasPlayer((current) => current != player && !player.inRange(current))) {
				player.addSkill(event.name + "_distance");
				player.addMark(event.name + "_distance", 1, false);
			} else {
				const card = get.cardPile2((card) => card.name == "sha");
				if (card) await player.gain(card, "gain2");
				else game.log("但是牌堆里已经没有杀了！");
			}
		},
		subSkill: { distance: {
			charlotte: true,
			onremove: true,
			mod: { attackRange(player, num) {
				return num + player.countMark("twyangshi_distance");
			} },
			markimage: "image/card/attackRange.png",
			intro: { content: "攻击范围+#" }
		} }
	},
	zhenshan: {
		audio: 2,
		enable: ["chooseToUse", "chooseToRespond"],
		filter(event, player) {
			if (event.type == "wuxie" || player.hasSkill("zhenshan_used")) return false;
			const nh = player.countCards("h");
			if (!game.hasPlayer(function(current) {
				return current != player && current.countCards("h") < nh;
			})) return false;
			for (const i of lib.inpile) {
				if (get.type(i) != "basic") continue;
				const card = {
					name: i,
					isCard: true
				};
				if (event.filterCard(card, player, event)) return true;
				if (i == "sha") for (const j of lib.inpile_nature) {
					card.nature = j;
					if (event.filterCard(card, player, event)) return true;
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				const list = [];
				for (const i of lib.inpile) {
					if (get.type(i) != "basic") continue;
					const card = {
						name: i,
						isCard: true
					};
					if (event.filterCard(card, player, event)) list.push([
						"基本",
						"",
						i
					]);
					if (i == "sha") for (const j of lib.inpile_nature) {
						card.nature = j;
						if (event.filterCard(card, player, event)) list.push([
							"基本",
							"",
							i,
							j
						]);
					}
				}
				return ui.create.dialog("振赡", [list, "vcard"], "hidden");
			},
			check(button) {
				const player = _status.event.player;
				const card = {
					name: button.link[2],
					nature: button.link[3]
				};
				if (card.name == "jiu") return 0;
				if (game.hasPlayer(function(current) {
					return get.effect(current, card, player, player) > 0;
				})) {
					if (card.name == "sha") {
						const eff = player.getUseValue(card);
						if (eff > 0) return 2.9 + eff / 10;
						return 0;
					} else if (card.name == "tao" || card.name == "shan") return 4;
				}
				return 0;
			},
			backup(links, player) {
				return {
					filterCard: () => false,
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						isCard: true
					},
					selectCard: -1,
					log: false,
					async precontent(event, trigger, player) {
						const result = await player.chooseTarget({
							prompt: "赈赡：选择一名手牌数小于你的角色交换手牌",
							filterTarget(card, player, target) {
								return target != player && target.countCards("h") < player.countCards("h");
							},
							forced: true,
							ai(target) {
								return get.attitude(get.player(), target) * Math.sqrt(target.countCards("h") + 1);
							}
						}).forResult();
						if (result?.bool) {
							player.logSkill("zhenshan", result.targets);
							player.addTempSkill("zhenshan_used");
							await player.swapHandcards(result.targets[0]);
						} else event.result.cancel = true;
						await game.delayx();
					}
				};
			},
			prompt(links, player) {
				return "选择" + get.translation(links[0][3] || "") + "【" + get.translation(links[0][2]) + "】的目标";
			}
		},
		ai: {
			order() {
				const player = _status.event.player;
				const event = _status.event;
				const nh = player.countCards("h");
				if (game.hasPlayer(function(current) {
					return get.attitude(player, current) > 0 && current.countCards("h") < nh;
				})) {
					if (event.type == "dying") {
						if (event.filterCard({ name: "tao" }, player, event)) return .5;
					} else {
						if (event.filterCard({ name: "tao" }, player, event) || event.filterCard({ name: "shan" }, player, event)) return 4;
						if (event.filterCard({ name: "sha" }, player, event)) return 2.9;
					}
				}
				return 0;
			},
			save: true,
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				if (player.getStat().skill.olzhenshan > 0) return false;
				const nh = player.countCards("h");
				return game.hasPlayer(function(current) {
					return current != player && current.countCards("h") < nh;
				});
			},
			result: { player(player) {
				if (_status.event.type == "dying") return get.attitude(player, _status.event.dying);
				return 1;
			} }
		}
	},
	twfenghan: {
		audio: "liubing",
		trigger: { player: "useCardToPlayered" },
		usable: 1,
		filter(event, player) {
			return event.isFirstTarget && event.targets.length > 0 && (event.card.name == "sha" || get.type(event.card, null, false) == "trick" && get.tag(event.card, "damage") > 0);
		},
		async cost(event, trigger, player) {
			const num = trigger.targets.length;
			event.result = await player.chooseTarget([1, num], get.prompt(event.name.slice(0, -5)), `令至多${get.cnNumber(num)}名角色各摸一张牌`).set("ai", (target) => {
				return Math.sqrt(5 - Math.min(4, target.countCards("h"))) * get.attitude(get.player(), target) * (target.hasSkillTag("nogain") ? .1 : 1);
			}).forResult();
		},
		async content(event, trigger, player) {
			await game.asyncDraw(event.targets.sortBySeat());
			await game.delayx();
		}
	},
	twcongji: {
		audio: "heji",
		trigger: {
			player: "loseAfter",
			global: "loseAsyncAfter"
		},
		filter(event, player) {
			if (player === _status.currentPhase || event.type !== "discard" || event.getlx === false || !game.hasPlayer((current) => current !== player)) return false;
			const evt = event.getl(player);
			for (const card of evt.cards2) if (get.color(card, player) === "red" && get.position(card, true) === "d") return true;
			return false;
		},
		async cost(event, trigger, player) {
			const cards = trigger.getl(player).cards2.filter((card) => get.color(card, player) === "red" && get.position(card, true) === "d");
			const goon = game.hasPlayer((current) => current !== player && get.attitude(player, current) > 0);
			const buttonResult = await player.chooseButton({
				createDialog: ["从击：选择任意张牌交给其他角色", cards],
				selectButton: [1, cards.length],
				ai: (button) => goon ? get.value(button.link) : button.link.name === "du" ? 1 : 0
			}).forResult();
			if (!buttonResult.bool) {
				event.result = { bool: false };
				return;
			}
			const selectedCards = buttonResult.links;
			const targetResult = await player.chooseTarget({
				prompt: "选择一名角色获得以下牌：",
				prompt2: get.translation(selectedCards),
				forced: true,
				filterTarget: lib.filter.notMe,
				ai(target) {
					if (selectedCards[0].name === "du") return -get.attitude(player, target);
					let att = get.attitude(player, target);
					if (att <= 0) return 0;
					if (target.hasSkillTag("nogain")) att /= 10;
					if (target.hasJudge("lebu")) att /= 4;
					return get.value(selectedCards, target) * att;
				}
			}).forResult();
			event.result = {
				bool: targetResult.bool,
				cards: selectedCards,
				targets: targetResult.targets
			};
		},
		async content(event, trigger, player) {
			await event.targets[0].gain({
				cards: event.cards,
				animate: "gain2"
			});
		}
	},
	twdianyi: {
		audio: 2,
		trigger: { player: "phaseEnd" },
		forced: true,
		filter(event, player) {
			if (!player.getHistory("sourceDamage").length) return player.countCards("h") != 4;
			return player.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const num = player.countCards("h");
			if (player.getHistory("sourceDamage").length) player.chooseToDiscard({
				position: "h",
				forced: true,
				selectCard: num
			});
			else if (num > 4) player.chooseToDiscard({
				position: "h",
				forced: true,
				selectCard: num - 4,
				allowChooseAll: true
			});
			else player.drawTo(4);
		}
	},
	twyingji: {
		audio: 2,
		enable: ["chooseToUse", "chooseToRespond"],
		hiddenCard(player, name) {
			return player != _status.currentPhase && lib.inpile.includes(name) && player.countCards("h") == 0;
		},
		filter(event, player) {
			if (player == _status.currentPhase || player.countCards("h") > 0) return false;
			for (var i of lib.inpile) {
				if (i == "wuxie") continue;
				var type = get.type(i);
				if ((type == "basic" || type == "trick") && event.filterCard({
					name: i,
					isCard: true
				}, player, event)) return true;
				if (i == "sha") {
					for (var j of lib.inpile_nature) if (event.filterCard({
						name: i,
						nature: j,
						isCard: true
					}, player, event)) return true;
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				var list = [];
				for (var i of lib.inpile) {
					if (i == "wuxie") continue;
					var type = get.type(i);
					if (type == "basic" || type == "trick") {
						var card = {
							name: i,
							isCard: true
						};
						if (event.filterCard(card, player, event)) list.push([
							type,
							"",
							i
						]);
						if (i == "sha") for (var j of lib.inpile_nature) {
							card.nature = j;
							if (event.filterCard(card, player, event)) list.push([
								"基本",
								"",
								"sha",
								j
							]);
						}
					}
				}
				return ui.create.dialog("应机", [list, "vcard"]);
			},
			check(button) {
				var player = _status.event.player;
				var card = {
					name: button.link[2],
					nature: button.link[3]
				};
				return _status.event.getParent().type == "phase" ? player.getUseValue(card) : 1;
			},
			backup(links, player) {
				return {
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						isCard: true
					},
					filterCard: () => false,
					selectCard: -1,
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("twyingji");
						player.draw("nodelay");
					}
				};
			},
			prompt(links) {
				return "将一张手牌当做" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用";
			}
		},
		ai: {
			fireAttack: true,
			respondShan: true,
			respondSha: true,
			skillTagFilter(player) {
				if (player == _status.currentPhase || player.countCards("h") > 0) return false;
			},
			order: 10,
			result: { player(player) {
				if (_status.event.dying) return get.attitude(player, _status.event.dying) > 0;
				return 1;
			} }
		},
		group: ["twyingji_wuxie"]
	},
	twyingji_wuxie: {
		enable: "chooseToUse",
		viewAs: {
			name: "wuxie",
			isCard: true
		},
		sourceSkill: "twyingji",
		viewAsFilter(player) {
			return player != _status.currentPhase && player.countCards("h") == 0;
		},
		filterCard: () => false,
		prompt: "视为使用【无懈可击】并摸一张牌",
		selectCard: [0, 1],
		check: () => 1,
		log: false,
		async precontent(event, trigger, player) {
			player.logSkill("twyingji");
			player.draw("nodelay");
		},
		ai: { order: 4 }
	},
	twshanghe: {
		trigger: { player: "dying" },
		limited: true,
		audio: 2,
		filter(event, player) {
			return game.hasPlayer((current) => current !== player && current.hasCards("he"));
		},
		prompt: "是否发动【觞贺】？",
		skillAnimation: true,
		animationColor: "soil",
		logTarget: (event, player) => game.filterPlayer((current) => current !== player),
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			event.targets = game.filterPlayer((current) => current !== player);
			let hasJiu = false;
			for (const current of event.targets) {
				if (!current.hasCards("he")) continue;
				const result = await current.chooseCard({
					prompt: `交给${get.translation(player)}一张牌`,
					position: "he",
					forced: true,
					ai: (card) => 100 - get.value(card)
				}).forResult();
				if (!result.bool || !result.cards?.length) continue;
				if (!hasJiu && get.name(result.cards[0], player) === "jiu") hasJiu = true;
				await current.give(result.cards, player);
			}
			if (!hasJiu && player.hp < 1) await player.recover(1 - player.hp);
		}
	},
	twkaiji: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			const skillName = event.name.slice(0, -5);
			const num = 1 + game.getAllGlobalHistory("everything", (evt) => evt.name === "dying").map((evt) => evt.player).unique().length;
			event.result = await player.chooseTarget([1, num], get.prompt(skillName), `令至多${get.cnNumber(num)}名角色各摸一张牌`).set("ai", (target) => {
				return Math.sqrt(5 - Math.min(4, target.countCards("h"))) * get.attitude(get.player(), target) * (target.hasSkillTag("nogain") ? .1 : 1);
			}).forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			await game.asyncDraw(targets.sortBySeat());
			if (targets.length > 1) await game.delayx();
			if (targets.some((current) => current.hasHistory("gain", (evt) => evt.getParent(2) == event && get.type(evt.cards[0], current) != "basic"))) await player.draw();
		}
	},
	twshepan: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		usable: 1,
		filter(event, player) {
			return player != event.player;
		},
		async cost(event, trigger, player) {
			const { player: target } = trigger;
			const choiceList = ["摸一张牌", `将${get.translation(target)}区域内的一张牌置于牌堆顶`];
			const choices = ["选项一"];
			if (target.countCards("hej") > 0) choices.push("选项二");
			else choiceList[1] = "<span style=\"opacity:0.5\">" + choiceList[1] + "</span>";
			choices.push("cancel2");
			const result = await player.chooseControl(choices).set("choiceList", choiceList).set("choice", (() => {
				if (choices.length > 2 && get.effect(target, { name: "guohe_copy" }, player, player) > 0) return 1;
				return 0;
			})()).forResult();
			event.result = {
				bool: result?.control !== "cancel2",
				targets: [target],
				cost_data: result?.control
			};
		},
		async content(event, trigger, player) {
			const { targets: [target], cost_data } = event;
			if (cost_data == "选项一") await player.draw();
			else {
				const result = await player.choosePlayerCard(target, "hej", true).forResult();
				if (result?.links?.length) {
					const card = result.links[0];
					target.$throw(get.position(card) == "h" ? 1 : card, 1e3);
					await target.lose(card, ui.cardPile, "insert");
				}
			}
			await game.delayx();
			if (player.countCards("h") !== target.countCards("h")) return;
			const num = player.storage.counttrigger?.[event.name];
			if (typeof num == "number" && num > 0) player.storage.counttrigger[event.name]--;
			if ((await player.chooseBool(`是否令${get.translation(trigger.card)}对自己无效？`).set("ai", () => {
				const evt = _status.event.getTrigger();
				return get.effect(evt.target, evt.card, evt.player, evt.target) < 0;
			}).forResult())?.bool) trigger.excluded.add(player);
		}
	},
	twfuzuan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer((current) => {
				return current.getSkills(null, false, false).filter((i) => {
					return get.is.zhuanhuanji(i, current);
				}).length > 0;
			});
		},
		filterTarget(card, player, target) {
			return target.getSkills(null, false, false).filter((i) => {
				return get.is.zhuanhuanji(i, target);
			}).length > 0;
		},
		async content(event, trigger, player) {
			const { target } = event;
			const list = target.getSkills(null, false, false).filter((i) => {
				return get.is.zhuanhuanji(i, target);
			});
			let control;
			if (list.length === 1) control = list[0];
			else control = (await player.chooseControl({
				controls: list,
				prompt: `选择变更${get.translation(target)}一个技能的状态`,
				choice: list.includes("twfeifu") ? "twfeifu" : 0,
				ai: () => _status.event.choice
			}).forResult()).control;
			target.changeZhuanhuanji(control);
			target.popup(control, "wood");
			game.log(target, "的", `#g【${get.translation(control)}】`, "发生了状态变更");
			await game.delayx();
		},
		ai: {
			order: 8,
			result: { target(player, target) {
				if (!target.hasSkill("twfeifu")) return 0;
				return target.storage.twfeifu ? -1 : 1;
			} }
		},
		group: "twfuzuan_damage",
		subSkill: { damage: {
			audio: "twfuzuan",
			trigger: {
				player: "damageEnd",
				source: "damageSource"
			},
			filter(event, player) {
				return game.hasPlayer((current) => {
					return current.getSkills(null, false, false).filter((i) => {
						return get.is.zhuanhuanji(i, current);
					}).length > 0;
				});
			},
			async cost(event, trigger, player) {
				event.result = await player.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "变更一名角色的一个转换技的状态",
					filterTarget: lib.skill.twfuzuan.filterTarget,
					ai: (target) => get.effect(target, "twfuzuan", player, player)
				}).forResult();
			},
			async content(event, trigger, player) {
				const [target] = event.targets;
				const next = game.createEvent("twfuzuan");
				next.player = player;
				next.target = target;
				next.setContent(lib.skill.twfuzuan.content);
				await next;
			}
		} }
	},
	twchongqi: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame"
		},
		forced: true,
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		logTarget: () => game.filterPlayer().sortBySeat(),
		async content(event, trigger, player) {
			for (const current of game.filterPlayer().sortBySeat()) await current.addSkills("twfeifu");
			await game.delayx();
			const result = await player.chooseTarget({
				prompt: "是否减1点体力上限，并令一名其他角色获得技能【复纂】？",
				filterTarget: lib.filter.notMe,
				ai(target) {
					if (player.hasUnknown() && !target.isZhu) return 0;
					if (player.getEnemies().includes(target)) return 0;
					return get.attitude(player, target);
				}
			}).forResult();
			if (!result.bool) return;
			await player.loseMaxHp();
			const target = result.targets[0];
			player.line(target, "fire");
			await target.addSkills("twfuzuan");
			await game.delayx();
		},
		derivation: ["twfeifu", "twfuzuan"]
	},
	twfeifu: {
		audio: 2,
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted"
		},
		zhuanhuanji: true,
		forced: true,
		mark: true,
		marktext: "☯",
		intro: { content(storage, player) {
			return `${storage ? "当你使用【杀】指定唯一目标后" : "当你成为【杀】的唯一目标后"}目标角色须交给使用者一张牌。若此牌为装备牌，则使用者可使用此牌。`;
		} },
		filter(event, player, name) {
			return event.card.name === "sha" && event.targets.length === 1 && event.player.isIn() && event.target.hasCards("he") && name === "useCardToPlayered" === Boolean(player.storage.twfeifu);
		},
		logTarget(event, player) {
			return player.storage.twfeifu ? event.target : event.player;
		},
		async content(event, trigger, player) {
			player.changeZhuanhuanji("twfeifu");
			const result = await trigger.target.chooseCard({
				position: "he",
				forced: true,
				prompt: `非服：交给${get.translation(trigger.player)}一张牌`,
				prompt2: "若选择装备牌，则其可以使用此牌"
			}).forResult();
			if (!result.bool) return;
			const card = result.cards[0];
			await trigger.target.give(card, trigger.player);
			const target = trigger.player;
			if (target.getCards("h").includes(card) && get.type(card, null, target) === "equip" && target.hasUseTarget(card)) await target.chooseUseTarget({
				card,
				nopopup: true
			});
		}
	},
	twjingce: {
		marktext: "策",
		intro: {
			name: "策",
			content: "mark"
		},
		audio: 2,
		trigger: { player: "useCardAfter" },
		frequent: true,
		filter(event, player) {
			const evt = event.getParent("phaseUse");
			if (!evt || evt.player !== player) return false;
			const history = player.getHistory("useCard", (evtx) => {
				return evtx.getParent("phaseUse") === evt;
			});
			return history && history.indexOf(event) === player.hp - 1;
		},
		frequent: true,
		async content(event, trigger, player) {
			await player.draw(2);
			if (player.getHistory("sourceDamage").length || player.getHistory("gain", (evt) => {
				return evt.getParent("phaseUse") === trigger.getParent("phaseUse") && evt.getParent().name === "draw";
			}).length > 1) player.addMark("twjingce", 1);
		}
	},
	yuzhang: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.source && player.hasMark("twjingce");
		},
		async cost(event, trigger, player) {
			const { source } = trigger;
			const choiceList = [`令${get.translation(source)}本回合不能再使用或打出牌`];
			if (source.hasCards("he")) choiceList.push(`令${get.translation(source)}弃置两张牌`);
			const result = await player.chooseControl({
				controls: ["cancel2"],
				prompt2: get.prompt2(event.skill),
				choiceList,
				ai: () => {
					if (get.attitude(player, source) >= 0) return "cancel2";
					if (source.hasSkillTag("noh") || source.hasSkillTag("noe") || source.countCards("h") >= 4) return 0;
					if (source.hp > 1 && source.countCards("he") > 1) return 1;
					return [0, 1].randomGet();
				}
			}).forResult();
			event.result = {
				bool: result.control !== "cancel2",
				targets: [source],
				cost_data: result.index
			};
		},
		async content(event, trigger, player) {
			const { source } = trigger;
			player.removeMark("twjingce", 1);
			if (event.cost_data === 0) source.addTempSkill("yuzhang_dontuse");
			else await source.chooseToDiscard({
				position: "he",
				selectCard: 2,
				forced: true
			});
		},
		group: "yuzhang_skip",
		subSkill: {
			skip: {
				audio: "yuzhang",
				trigger: { player: [
					"phaseZhunbeiBefore",
					"phaseJudgeBefore",
					"phaseDrawBefore",
					"phaseUseBefore",
					"phaseDiscardBefore",
					"phaseJieshuBefore"
				] },
				filter(event, player) {
					return player.hasMark("twjingce");
				},
				prompt2(event, player) {
					return `弃置一枚“策”并跳过${[
						"准备",
						"判定",
						"摸牌",
						"出牌",
						"弃牌",
						"结束"
					][lib.skill.yuzhang.subSkill.skip.trigger.player.slice().map((i) => i.slice(0, -6)).indexOf(event.name)]}阶段`;
				},
				check(event, player) {
					if (event.name === "phaseDiscard") return player.needsToDiscard();
					if (event.name === "phaseJudge") return player.hasCards("j");
					return false;
				},
				async content(event, trigger, player) {
					player.removeMark("twjingce", 1);
					trigger.cancel();
				}
			},
			dontuse: {
				charlotte: true,
				mark: true,
				mod: {
					cardEnabled(card) {
						return false;
					},
					cardRespondable(card) {
						return false;
					},
					cardSavable(card) {
						return false;
					}
				},
				intro: { content: "不能使用或打出牌" }
			}
		},
		ai: { combo: "twjingce" }
	},
	twlihuo: {
		trigger: { player: "useCard1" },
		filter(event, player) {
			return event.card.name === "sha" && !game.hasNature(event.card);
		},
		audio: "lihuo",
		prompt2(event) {
			return `将${get.translation(event.card)}改为火属性`;
		},
		audioname: ["re_chengpu"],
		check(event, player) {
			return game.hasPlayer((current) => {
				return !event.targets.includes(current) && player.canUse(event.card, current) && get.effect(current, {
					name: "sha",
					nature: "fire",
					cards: event.cards.slice(0)
				}, player, player) > 0;
			});
		},
		async content(event, trigger, player) {
			game.setNature(trigger.card, "fire");
			trigger.card.twlihuo_buffed = true;
		},
		group: ["twlihuo2", "twlihuo3"],
		ai: { fireAttack: true }
	},
	twlihuo2: {
		trigger: { player: "useCard2" },
		sourceSkill: "twlihuo",
		filter(event, player) {
			if (event.card.name !== "sha" || !game.hasNature(event.card, "fire")) return false;
			return game.hasPlayer((current) => {
				return !event.targets.includes(current) && player.canUse(event.card, current);
			});
		},
		async cost(event, trigger, player) {
			const result = await player.chooseTarget({
				prompt: get.prompt("twlihuo"),
				prompt2: `为${get.translation(trigger.card)}增加一个目标`,
				filterTarget(card, player, target) {
					return !trigger.targets.includes(target) && player.canUse(trigger.card, target);
				},
				ai: (target) => get.effect(target, trigger.card, player, player)
			}).forResult();
			if (!result.bool) {
				event.result = result;
				return;
			}
			if (!event.isMine() && !_status.connectMode) await game.delayx();
			event.result = result;
		},
		async content(event, trigger, player) {
			trigger.targets.push(event.targets[0]);
		}
	},
	twlihuo3: {
		trigger: { player: "useCardAfter" },
		sourceSkill: "twlihuo",
		filter(event, player) {
			return event.card.twlihuo_buffed && player.getHistory("sourceDamage", (evt) => {
				return evt.card === event.card && evt._dyinged;
			}).length > 0;
		},
		forced: true,
		audio: "lihuo",
		audioname: ["re_chengpu"],
		async content(event, trigger, player) {
			await player.loseHp();
		}
	},
	twchunlao: {
		audio: "chunlao",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer((current) => current.hasCards("hej")) && !game.hasPlayer((current) => current.getExpansions("twchunlao").length > 0);
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget({
				prompt: get.prompt(event.skill),
				prompt2: "将一名角色区域内的一张牌作为“醇”置于其武将牌上",
				filterTarget: (_card, player, target) => target.hasCards("hej"),
				ai: (target) => get.attitude(player, target) * (player === target ? 1 : 2)
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await player.choosePlayerCard({
				target,
				position: "hej",
				forced: true
			}).forResult();
			if (!result.bool) return;
			await target.addToExpansion({
				cards: result.cards,
				source: target,
				animate: "give",
				gaintag: ["twchunlao"]
			});
		},
		intro: {
			content: "expansion",
			markcount: "expansion"
		},
		group: ["twchunlao_sha", "twchunlao_dying"],
		subSkill: {
			sha: {
				trigger: { global: "useCard" },
				direct: true,
				filter(event, player) {
					return event.card.name === "sha" && event.player.hasCards("he") && event.player.getExpansions("twchunlao").length > 0;
				},
				async content(event, trigger, player) {
					const target = trigger.player;
					const goon = (() => {
						if (get.attitude(target, player) < 0) return false;
						for (const current of trigger.targets) if ((!current.mayHaveShan(player, "use") || trigger.player.hasSkillTag("directHit_ai", true, {
							target: current,
							card: trigger.card
						}, true)) && get.attitude(player, current) < 0 && !trigger.player.hasSkillTag("jueqing", false, current) && !current.hasSkillTag("filterDamage", null, {
							player: trigger.player,
							card: trigger.card
						})) return true;
						return false;
					})();
					const chooseEvent = target.chooseCard({
						position: "he",
						prompt: `醇醪：是否交给${get.translation(player)}一张牌，令${get.translation(trigger.card)}的伤害值基数+1？`,
						ai: (card) => (_status.event.goon ? 7 : 3.5) - get.value(card)
					}).set("goon", goon);
					const delayEvent = !target.isUnderControl(true) && !target.isOnline() ? game.delayx() : null;
					const result = await chooseEvent.forResult();
					if (delayEvent) await delayEvent;
					if (!result.bool) return;
					target.logSkill("twchunlao", player);
					if (!target.hasSkill("twchunlao")) game.trySkillAudio("twchunlao", player);
					const giveEvent = player !== target ? target.give(result.cards, player, "giveAuto") : null;
					trigger.baseDamage++;
					if (giveEvent) await giveEvent;
				}
			},
			dying: {
				audio: "chunlao",
				trigger: { global: "dying" },
				logTarget: "player",
				filter(event, player) {
					return event.player.getExpansions("twchunlao").length > 0;
				},
				prompt2: (event, player) => `移去${get.translation(event.player)}武将牌上的“醇”并摸一张牌，然后令其回复1点体力`,
				check(event, player) {
					return get.attitude(player, event.player) > 0;
				},
				async content(event, trigger, player) {
					const target = trigger.player;
					const cards = target.getExpansions("twchunlao");
					if (cards.length) await target.loseToDiscardpile({ cards });
					await player.draw();
					await target.recover();
				}
			}
		}
	},
	twfengji: {
		audio: 2,
		mahouSkill: true,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return !player.getExpansions("twfengji").length && !player.hasSkill("twfengji_mahou") && player.countCards("he");
		},
		async cost(event, trigger, player) {
			const result = await player.chooseCard({
				position: "he",
				prompt: get.prompt2("twfengji"),
				ai: (card) => {
					const name = card.name;
					let num = 0;
					for (const node of ui.cardPile.childNodes) if (node.name === name) num++;
					if (num < 2) return false;
					return 8 - get.value(card);
				}
			}).forResult();
			if (!result.bool) return;
			const controlResult = await player.chooseControl("1回合", "2回合", "3回合").set("prompt", "请选择施法时长").set("ai", () => {
				const player = _status.event.player;
				let safe = Math.min(player.getHandcardLimit(), player.countCards("h", "shan"));
				if (safe < Math.min(3, game.countPlayer())) {
					let next = player.next;
					while (next !== player && get.attitude(next, player) > 0) {
						safe++;
						next = next.next;
					}
				}
				return Math.max(2, Math.min(safe, 3, game.countPlayer())) - 1;
			}).forResult();
			event.result = {
				bool: true,
				cards: result.cards,
				cost_data: controlResult.index
			};
		},
		async content(event, trigger, player) {
			const index = event.cost_data;
			await player.addToExpansion({
				cards: event.cards,
				source: player,
				animate: "giveAuto",
				gaintag: ["twfengji"]
			});
			player.storage.twfengji_mahou = [index + 1, index + 1];
			player.addTempSkill("twfengji_mahou", { player: "die" });
		},
		marktext: "示",
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) player.loseToDiscardpile(cards);
		},
		intro: {
			content: "expansion",
			markcount: "expansion"
		},
		subSkill: { mahou: {
			trigger: { global: "phaseEnd" },
			forced: true,
			popup: false,
			charlotte: true,
			async content(event, trigger, player) {
				const list = player.storage.twfengji_mahou;
				list[1]--;
				if (list[1] === 0) {
					game.log(player, "的“蜂集”魔法生效");
					player.logSkill("twfengji");
					const cards = player.getExpansions("twfengji");
					if (cards.length) {
						let cards2 = [];
						const num = list[0];
						for (const card of cards) for (let i = 0; i < num; i++) {
							const card2 = get.cardPile2((cardx) => cardx.name === card.name && !cards2.includes(cardx));
							if (card2) cards2.push(card2);
							else break;
						}
						game.delayx();
						if (cards2.length) await player.gain(cards2, "gain2");
						await player.loseToDiscardpile(cards);
					}
					player.removeSkill("twfengji_mahou");
				} else {
					game.log(player, `的“蜂集”魔法剩余`, `#g${list[1]}回合`);
					player.markSkill("twfengji_mahou");
				}
			},
			ai: { threaten: 2.5 },
			mark: true,
			onremove: true,
			marktext: "♗",
			intro: {
				name: "施法：蜂集",
				markcount(storage) {
					if (storage) return storage[1];
					return 0;
				},
				content(storage) {
					if (storage) return "经过" + storage[1] + "个“回合结束时”后，若有“示”，则从牌堆中获得" + storage[0] + "张和“示”名称相同的牌";
					return "未指定施法效果";
				}
			}
		} }
	},
	twyiju: {
		audio: 2,
		locked: false,
		mod: {
			attackRangeBase(player, num) {
				if (player.getExpansions("twfengji").length) return player.hp;
			},
			cardUsable(card, player, num) {
				if (card.name == "sha" && player.getExpansions("twfengji").length) return num - 1 + player.hp;
			}
		},
		trigger: { player: "damageBegin3" },
		filter(event, player) {
			return player.getExpansions("twfengji").length > 0;
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.num++;
			const cards = player.getExpansions("twfengji");
			if (cards.length) player.loseToDiscardpile({ cards });
		},
		ai: {
			halfneg: true,
			combo: "twfengji"
		}
	},
	twbudao: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		derivation: [
			"twzhouhu",
			"twharvestinori",
			"twzuhuo",
			"twzhouzu",
			"twhuangjin",
			"twguimen",
			"twdidao"
		],
		limited: true,
		skillAnimation: true,
		animationColor: "metal",
		check(event, player) {
			return !player.hasUnknown() || !player.hasFriend();
		},
		skillValue: {
			twzhouhu: (target) => Math.random() < .6 ? .1 : 1,
			twzuhuo: (target, player) => get.damageEffect(target, player, player) > 0 ? .1 : 1,
			twharvestinori: (target) => .9 + Math.random() / 5,
			twhuangjin: (target) => Math.random() / 5,
			twguimen: (target) => Math.sqrt(Math.min(3, target.countCards("he", { suit: "spade" }))) * .09,
			twzhouzu: (target) => {
				const rand = Math.random();
				if (rand < .8) return 1 - Math.sqrt(.8 - rand);
				return 1;
			},
			twdidao: (target, player) => {
				if ([target, player].some((current) => current.getSkills().some((skill) => Boolean(get.info(skill)?.ai?.rejudge)))) return .05;
				return .85 + Math.random() / 5;
			}
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			await player.recover();
			const skills = lib.skill.twbudao.derivation.randomGets(3);
			const map = lib.skill.twbudao.skillValue;
			const bestTarget = game.filterPlayer().sort((a, b) => get.attitude(player, b) - get.attitude(player, a))[0];
			const aiTarget = player.identity === "nei" || get.attitude(player, bestTarget) < 6 ? player : bestTarget;
			const choiceList = skills.map((skill) => `<div class="skill">【${get.translation(lib.translate[`${skill}_ab`] || get.translation(skill).slice(0, 2))}】</div><div>${get.skillInfoTranslation(skill, player, false)}</div>`);
			const choice = [...skills].sort((a, b) => (map[b](aiTarget, player) || .5) - (map[a](aiTarget, player) || .5))[0];
			const skill = (await player.chooseControl({
				controls: skills,
				choiceList,
				prompt: "布道：选择获得一个技能",
				ai: () => _status.event.choice,
				choice
			}).set("displayIndex", false).forResult()).control;
			await player.addSkills(skill);
			const targetResult = await player.chooseTarget({
				prompt: `是否令一名其他角色也获得【${get.translation(skill)}】？`,
				filterTarget: lib.filter.notMe,
				ai: (target) => {
					const player = _status.event.player;
					if (player.identity === "nei") return 0;
					return get.attitude(player, target);
				}
			}).forResult();
			if (!targetResult.bool) return;
			const target = targetResult.targets[0];
			player.line(target, "green");
			const addSkillEvent = target.addSkills(skill);
			let cards = target.getCards("he");
			await addSkillEvent;
			if (!cards.length) return;
			if (cards.length > 1) {
				const cardResult = await target.chooseCard({
					position: "he",
					forced: true,
					prompt: `交给${get.translation(player)}一张牌作为学费`
				}).forResult();
				if (!cardResult.bool) return;
				cards = cardResult.cards;
			}
			await target.give(cards, player);
		}
	},
	twzhouhu: {
		mahouSkill: true,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return !player.hasSkill("twzhouhu_mahou") && player.hasCards("h", lib.skill.twzhouhu.filterCard);
		},
		filterCard: { color: "red" },
		check(card) {
			if (_status.event.player.isHealthy()) return 0;
			return 7 - get.value(card);
		},
		async content(event, trigger, player) {
			const result = await player.chooseControl({
				controls: [
					"1回合",
					"2回合",
					"3回合"
				],
				prompt: "请选择施法时长",
				ai: () => {
					const player = _status.event.player;
					let safe = 1;
					if (safe < Math.min(3, game.countPlayer(), player.getDamagedHp())) {
						let next = player.next;
						while (next !== player && get.attitude(next, player) > 0) {
							safe++;
							next = next.next;
						}
					}
					return Math.max(1, Math.min(safe, 3, game.countPlayer(), player.getDamagedHp())) - 1;
				}
			}).forResult();
			player.storage.twzhouhu_mahou = [result.index + 1, result.index + 1];
			player.addTempSkill("twzhouhu_mahou", { player: "die" });
		},
		ai: {
			order: 2,
			result: { player: 1 }
		},
		subSkill: { mahou: {
			trigger: { global: "phaseEnd" },
			forced: true,
			popup: false,
			charlotte: true,
			async content(event, trigger, player) {
				const list = player.storage.twzhouhu_mahou;
				list[1]--;
				if (list[1] !== 0) {
					game.log(player, "的“咒护”魔法剩余", `#g${list[1]}回合`);
					player.markSkill("twzhouhu_mahou");
					return;
				}
				game.log(player, "的“咒护”魔法生效");
				player.logSkill("twzhouhu");
				const num = list[0];
				const recoverEvent = player.recover(num);
				player.removeSkill("twzhouhu_mahou");
				await recoverEvent;
			},
			mark: true,
			onremove: true,
			marktext: "♗",
			intro: {
				name: "施法：咒护",
				markcount(storage) {
					if (storage) return storage[1];
					return 0;
				},
				content(storage) {
					if (!storage) return "未指定施法效果";
					return `经过${storage[1]}个“回合结束时”后，回复${storage[0]}点体力`;
				}
			}
		} }
	},
	twharvestinori: {
		mahouSkill: true,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return !player.hasSkill("twharvestinori_mahou") && player.hasCards("h", lib.skill.twharvestinori.filterCard);
		},
		filterCard: { color: "black" },
		check(card) {
			return 8 - get.value(card);
		},
		async content(event, trigger, player) {
			const result = await player.chooseControl({
				controls: [
					"1回合",
					"2回合",
					"3回合"
				],
				prompt: "请选择施法时长",
				ai: () => {
					let safe = player.hp;
					if (safe < Math.min(3, game.countPlayer())) {
						let next = player.next;
						while (next !== player && get.attitude(next, player) > 0) {
							safe++;
							next = next.next;
						}
					}
					return Math.max(1, Math.min(safe, 3, game.countPlayer())) - 1;
				}
			}).forResult();
			player.storage.twharvestinori_mahou = [result.index + 1, result.index + 1];
			player.addTempSkill("twharvestinori_mahou", { player: "die" });
		},
		ai: {
			order: 8,
			result: { player: 1 }
		},
		subSkill: { mahou: {
			trigger: { global: "phaseEnd" },
			forced: true,
			popup: false,
			charlotte: true,
			async content(event, trigger, player) {
				const list = player.storage.twharvestinori_mahou;
				list[1]--;
				if (list[1] === 0) {
					game.log(player, "的“丰祈”魔法生效");
					player.logSkill("twharvestinori");
					const num = list[0] * 2;
					const drawEvent = player.draw(num);
					player.removeSkill("twharvestinori_mahou");
					await drawEvent;
				} else {
					game.log(player, "的“丰祈”魔法剩余", `#g${list[1]}回合`);
					player.markSkill("twharvestinori_mahou");
				}
			},
			mark: true,
			onremove: true,
			marktext: "♗",
			intro: {
				name: "施法：丰祈",
				markcount(storage) {
					if (storage) return storage[1];
					return 0;
				},
				content(storage) {
					if (storage) return `经过${storage[1]}个“回合结束时”后，摸${storage[0] * 2}张牌`;
					return "未指定施法效果";
				}
			}
		} }
	},
	twzuhuo: {
		mahouSkill: true,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return !player.hasSkill("twzuhuo_mahou") && player.countCards("he", lib.skill.twzuhuo.filterCard) > 0;
		},
		filterCard(card) {
			return get.type(card) !== "basic";
		},
		position: "he",
		check(card) {
			return 7 - get.value(card);
		},
		async content(event, trigger, player) {
			const result = await player.chooseControl({
				controls: [
					"1回合",
					"2回合",
					"3回合"
				],
				prompt: "请选择施法时长",
				ai: () => {
					const player = _status.event.player;
					let safe = Math.min(player.getHandcardLimit(), player.countCards("h", "shan"));
					if (safe < Math.min(3, game.countPlayer())) {
						let next = player.next;
						while (next !== player && get.attitude(next, player) > 0) {
							safe++;
							next = next.next;
						}
					}
					return Math.max(2, Math.min(safe, 3, game.countPlayer())) - 1;
				}
			}).forResult();
			player.storage.twzuhuo_mahou = [result.index + 1, result.index + 1];
			player.addTempSkill("twzuhuo_mahou", { player: "die" });
		},
		ai: {
			order: 2,
			result: { player: 1 }
		},
		subSkill: {
			mahou: {
				trigger: { global: "phaseEnd" },
				forced: true,
				popup: false,
				charlotte: true,
				async content(event, trigger, player) {
					const list = player.storage.twzuhuo_mahou;
					list[1]--;
					if (list[1] === 0) {
						game.log(player, "的“阻祸”魔法生效");
						player.logSkill("twzuhuo");
						const num = list[0];
						player.addSkill("twzuhuo_effect");
						player.addMark("twzuhuo_effect", num, false);
						player.removeSkill("twzuhuo_mahou");
					} else {
						game.log(player, "的“阻祸”魔法剩余", `#g${list[1]}回合`);
						player.markSkill("twzuhuo_mahou");
					}
				},
				mark: true,
				onremove: true,
				marktext: "♗",
				intro: {
					name: "施法：阻祸",
					markcount(storage) {
						if (storage) return storage[1];
						return 0;
					},
					content(storage) {
						if (storage) return `经过${storage[1]}个“回合结束时”后，获得${storage[0]}层“防止一次伤害”的效果`;
						return "未指定施法效果";
					}
				}
			},
			effect: {
				charlotte: true,
				onremove: true,
				trigger: { player: "damageBegin2" },
				forced: true,
				filter(event, player) {
					return player.hasMark("twzuhuo_effect");
				},
				async content(event, trigger, player) {
					trigger.cancel();
					player.removeMark("twzuhuo_effect", 1, false);
					if (!player.countMark("twzuhuo_effect")) player.removeSkill("twzuhuo_effect");
				},
				marktext: "阻︎",
				intro: {
					onremove: true,
					content: "防止接下来的#次伤害"
				}
			}
		}
	},
	twzhouzu: {
		enable: "phaseUse",
		usable: 1,
		mahouSkill: true,
		filter(event, player) {
			return !player.hasSkill("twzhouzu_mahou");
		},
		filterTarget(card, player, target) {
			return player !== target;
		},
		line: false,
		delay: false,
		async content(event, trigger, player) {
			const target = event.target;
			const result = await player.chooseControl({
				controls: [
					"1回合",
					"2回合",
					"3回合"
				],
				prompt: "请选择施法时长",
				ai: () => {
					const player = _status.event.player;
					let safe = 1;
					if (safe < Math.min(3, game.countPlayer())) {
						let next = player.next;
						while (next !== player && get.attitude(next, player) > 0) {
							safe++;
							next = next.next;
						}
					}
					return Math.max(2, Math.min(safe, 3, game.countPlayer())) - 1;
				}
			}).forResult();
			player.storage.twzhouzu_mahou = [
				result.index + 1,
				result.index + 1,
				target
			];
			player.addTempSkill("twzhouzu_mahou", { player: "die" });
		},
		subSkill: { mahou: {
			trigger: { global: "phaseEnd" },
			forced: true,
			popup: false,
			charlotte: true,
			async content(event, trigger, player) {
				const list = player.storage.twzhouzu_mahou;
				list[1]--;
				if (list[1] === 0) {
					game.log(player, "的“咒诅”魔法生效");
					list[0];
					const target = list[2];
					player.logSkill("twzhouzu", target);
					const discard = target.chooseToDiscard({
						prompt: `${get.translation(player)}对你的“咒诅”魔法生效，请弃置${get.cnNumber(list[0])}张牌`,
						selectCard: list[0],
						forced: true
					});
					const damage = target.damage({ nature: "thunder" });
					player.removeSkill("twzhouzu_mahou");
					await discard;
					await damage;
				} else {
					game.log(player, "的“咒阻”魔法剩余", `#g${list[1]}回合`);
					player.markSkill("twzhouzu_mahou");
				}
			},
			mark: true,
			onremove: true,
			marktext: "♗",
			intro: {
				name: "施法：咒诅",
				markcount(storage) {
					if (storage) return storage[1];
					return 0;
				},
				content(storage) {
					if (storage) return `经过${storage[1]}个“回合结束时”后，你令${get.translation(storage[2])}弃置${get.cnNumber(storage[0])}张牌，然后你对其造成1点雷电伤害`;
					return "未指定施法效果";
				}
			}
		} },
		ai: {
			order: 1,
			result: { target: -5 }
		}
	},
	twhuangjin: {
		trigger: { target: "useCardToTarget" },
		forced: true,
		logTarget: "player",
		filter(event, player) {
			return event.card.name === "sha" && typeof get.number(event.card) === "number";
		},
		async content(event, trigger, player) {
			const judge = player.judge((card) => {
				const evt = _status.event.getTrigger();
				if (Math.abs(get.number(card) - get.number(evt.card)) <= 1) return 2;
				return -1;
			});
			judge.judge2 = (result) => result.bool;
			if ((await judge.forResult()).bool) trigger.getParent().excluded.add(player);
		},
		ai: { effect: { target_use(card, player, target, current, isLink) {
			if (card.name === "sha" && !isLink) return .8;
		} } }
	},
	twguimen: {
		trigger: {
			player: "loseAfter",
			global: "loseAsyncAfter"
		},
		direct: true,
		filter(event, player) {
			if (event.type !== "discard") return false;
			return event.getl(player).cards2.some((card) => get.suit(card, player) === "spade");
		},
		forced: true,
		async content(event, trigger, player) {
			const cards = trigger.getl(player).cards2.filter((card) => get.suit(card, player) === "spade");
			if (!cards.length) return;
			event.cards = cards;
			while (cards.length) {
				let judgingSpade;
				if (cards.length === 1) judgingSpade = cards[0];
				else {
					const buttonResult = await player.chooseButton({
						createDialog: ["鬼门：选择一张♠牌，为其进行判定", cards],
						forced: true
					}).forResult();
					if (!buttonResult.bool || !buttonResult.links) return;
					judgingSpade = buttonResult.links[0];
				}
				event.judgingSpade = judgingSpade;
				cards.remove(judgingSpade);
				game.log(player, "选择", `#y${get.translation(judgingSpade)}`, "进行判定");
				if (!(await player.judge({
					judge: (result) => {
						if (Math.abs(get.number(result) - get.number(judgingSpade)) <= 1) return 4;
						return -1;
					},
					judge2: (result) => result.bool
				}).forResult()).bool || !game.hasPlayer((current) => current !== player)) continue;
				const targetResult = await player.chooseTarget({
					prompt: "选择一名其他角色，对其造成2点雷电伤害",
					filterTarget: lib.filter.notMe,
					forced: true,
					ai: (target) => get.damageEffect(target, player, player, "thunder")
				}).forResult();
				if (targetResult.bool) {
					const target = targetResult.targets[0];
					player.line(target, "thunder");
					await target.damage({
						num: 2,
						nature: "thunder"
					});
				}
			}
		}
	},
	twdidao: {
		trigger: { global: "judge" },
		filter(event, player) {
			return player.countCards("hes");
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseCard(`${get.translation(trigger.player)}的${trigger.judgestr || ""}判定为${get.translation(trigger.player.judging[0])}，${get.prompt(event.skill)}`, "hes", (card) => {
				const player = get.player();
				const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
				if (mod2 != "unchanged") return mod2;
				const mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
				if (mod != "unchanged") return mod;
				return true;
			}).set("ai", (card) => {
				const trigger = get.event().getTrigger();
				const { player, judging } = get.event();
				const result = trigger.judge(card) - trigger.judge(judging);
				const attitude = get.attitude(player, trigger.player);
				if (attitude == 0 || result == 0) {
					if (trigger.player != player) return 0;
					const checkx = get.color(card, player) == get.color(judging);
					if (checkx > 0) return checkx;
					return 0;
				}
				return result * (attitude > 0 ? 1 : -1);
			}).set("judging", trigger.player.judging[0]).forResult();
		},
		popup: false,
		async content(event, trigger, player) {
			const next = player.respond(event.cards, event.name, "highlight", "noOrdering");
			await next;
			const { cards } = next;
			if (cards?.length) {
				player.$gain2(trigger.player.judging[0]);
				await player.gain(trigger.player.judging[0]);
				const card = cards[0];
				if (get.color(card, player) == get.color(trigger.player.judging[0])) await player.draw("nodelay");
				trigger.player.judging[0] = cards[0];
				trigger.orderingCards.addArray(cards);
				game.log(trigger.player, "的判定牌改为", cards);
				await game.delay(2);
			}
		},
		ai: {
			rejudge: true,
			tag: { rejudge: 1 }
		}
	},
	twlingfa: {
		audio: 2,
		trigger: { global: "roundStart" },
		filter(event, player) {
			const skill = "twlingfa";
			return game.roundNumber < 3 || player.hasSkill(skill, null, false, false) && !lib.skill[skill].derivation.every((i) => player.hasSkill(i, null, false, false));
		},
		prompt2(event, player) {
			const skill = "twlingfa";
			switch (game.roundNumber) {
				case 1: return "本轮其他角色使用【杀】时，若其有牌，则其需弃置一张牌，否则你对其造成1点伤害";
				case 2: return "本轮其他角色使用【桃】结算结束后，若其有牌，则其需交给你一张牌，否则你对其造成1点伤害";
				default: return `失去【${get.translation(skill)}】并获得${lib.skill[skill].derivation.map((i) => "【" + get.translation(i) + "】").join("、")}`;
			}
		},
		async content(event, trigger, player) {
			switch (game.roundNumber) {
				case 1:
					player.line(game.filterPlayer((current) => current != player).sortBySeat());
					player.addTempSkill(`${event.name}_sha`, "roundStart");
					break;
				case 2:
					player.line(game.filterPlayer((current) => current != player).sortBySeat());
					player.addTempSkill(`${event.name}_tao`, "roundStart");
					break;
				default: await player.changeSkills(lib.skill[event.name].derivation, [event.name]);
			}
		},
		derivation: ["twzhian"]
	},
	twlingfa_sha: {
		audio: "twlingfa",
		trigger: { global: "useCard" },
		charlotte: true,
		forced: true,
		filter(event, player) {
			return player !== event.player && event.card.name === "sha" && event.player.countCards("he") > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await game.delayx();
			const goon = get.damageEffect(trigger.player, player, trigger.player) < 0;
			if (!(await trigger.player.chooseToDiscard({
				position: "he",
				prompt: `令法：弃置一张牌，或受到来自${get.translation(player)}的1点伤害`,
				ai: (card) => goon ? 8 - get.value(card) : 0
			}).forResult()).bool) await trigger.player.damage();
		},
		mark: true,
		marktext: "<span style=\"text-decoration: line-through;\">杀</span>",
		intro: { content: "其他角色使用【杀】时，若其有牌，则其需弃置一张牌，否则你对其造成1点伤害。" },
		sourceSkill: "twlingfa"
	},
	twlingfa_tao: {
		audio: "twlingfa",
		trigger: { global: "useCardAfter" },
		charlotte: true,
		forced: true,
		filter(event, player) {
			return player !== event.player && event.card.name === "tao" && event.player.countCards("he") > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await game.delayx();
			const goon = get.damageEffect(trigger.player, player, trigger.player) < 0;
			const result = await trigger.player.chooseCard({
				position: "he",
				prompt: `令法：交给${get.translation(player)}一张牌，否则受到来自其的1点伤害`,
				ai: (card) => goon ? 8 - get.value(card) : 0
			}).forResult();
			if (!result.bool) await trigger.player.damage();
			else await trigger.player.give(result.cards, player);
		},
		mark: true,
		marktext: "<span style=\"text-decoration: line-through;\">桃</span>",
		intro: { content: "其他角色使用【桃】结算结束后，若其有牌，则其需交给你一张牌，否则你对其造成1点伤害。" },
		sourceSkill: "twlingfa"
	},
	twzhian: {
		audio: 3,
		trigger: { global: "useCardAfter" },
		filter(event, player) {
			const target = event.player;
			if (player == target || !target.isIn()) return false;
			const type = get.type(event.card);
			if (type != "delay" && type != "equip") return false;
			if ((event.cards ?? []).length > 0) {
				const card = event.cards[0];
				if (get.owner(card)) {
					const position = get.position(card);
					if (position == "e" || position == "j") return true;
				}
			}
			return true;
		},
		async cost(event, trigger, player) {
			let [choiceList, choices] = [[], []];
			if ((trigger.cards ?? []).length > 0) {
				const card = trigger.cards[0];
				const str = get.translation(card);
				const owner = get.owner(card);
				let choice1 = `弃置${owner ? get.translation(owner) + "区域内的" : ""}${str}`;
				if (lib.filter.canBeDiscarded(card, player, owner)) choices.push("弃置卡牌");
				else choice1 = `<span style="opacity:0.5">${choice1}</span>`;
				choiceList.push(choice1);
				let choice2 = `弃置一张手牌，获得${str}`;
				if (player.hasCard((card) => lib.filter.cardDiscardable(card, player, event.skill), "h") && lib.filter.canBeGained(card, player, owner)) choices.push("获得卡牌");
				else choice2 = `<span style="opacity:0.5">${choice2}</span>`;
				choiceList.push(choice2);
			}
			let choice3 = `对${get.translation(trigger.player)}造成1点伤害`;
			if (trigger.player.isIn()) choices.push("造成伤害");
			else choice3 = `<span style="opacity:0.5">${choice3}</span>`;
			choiceList.push(choice3);
			const control = (await player.chooseControl(choices, "cancel2").set("choiceList", choiceList).set("prompt", get.prompt(event.skill)).set("ai", () => {
				const event = get.event(), { player, skill } = event, trigger = event.getTrigger(), card = trigger.cards[0], owner = get.owner(card);
				const getEffect = (choice) => {
					if (choice == "cancel2") return .1;
					if (choice == "造成伤害") return get.damageEffect(trigger.player, player, player);
					let result;
					if (get.position(card) == "j") result = -get.effect(player, {
						name: card.viewAs || card.name,
						cards: [card]
					}, player, player) * get.sgn(get.attitude(player, owner));
					else result = -(get.value(card, owner) - .01) * get.sgn(get.attitude(player, owner));
					if (choice == "弃置卡牌") return result;
					if (player.hasCard((cardx) => lib.filter.cardDiscardable(cardx, player, "twzhian") && get.value(cardx, player) < get.value(card, player), "h")) return result * 1.2;
					return 0;
				};
				let choices = event.controls.slice();
				choices.sort((a, b) => getEffect(b) - getEffect(a));
				return choices[0];
			}).forResult()).control;
			event.result = {
				bool: control && control !== "cancel2",
				cost_data: control
			};
		},
		usable: 1,
		popup: false,
		async content(event, trigger, player) {
			const card = (trigger.cards ?? [])[0];
			get.translation(card);
			const owner = get.owner(card);
			switch (event.cost_data) {
				case "弃置卡牌":
					player.logSkill(event.name, owner);
					await owner.modedDiscard(card, player);
					break;
				case "获得卡牌": {
					const next = player.chooseToDiscard("h", true);
					next.logSkill = [event.name, owner];
					if ((await next.forResult())?.bool && owner.getCards("ej").includes(card)) await player.gain([card], owner, "give", "bySelf");
					break;
				}
				case "造成伤害":
					player.logSkill(event.name, trigger.player);
					await trigger.player.damage();
			}
		},
		ai: { expose: .2 },
		global: "twzhian_ai",
		subSkill: { ai: { ai: { effect: { player_use(card, player, target) {
			if (get.type(card) !== "delay" && get.type(card) !== "equip") return 1;
			if (game.findPlayer((cur) => cur.hasSkill("twzhian") && !cur.storage.counttrigger?.twzhian && get.attitude(player, cur) <= 0)) return [.5, -.8];
		} } } } }
	},
	twyujue: {
		audio: 2,
		global: "twyujue_give",
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter"
		},
		direct: true,
		filter(event, player) {
			if (player === _status.currentPhase) return false;
			const cards = event.getg(player);
			if (!cards.length) return false;
			return game.hasPlayer((current) => {
				if (current === player) return false;
				const evt = event.getl(current);
				if (!evt || !evt.cards2 || !evt.cards2.filter((card) => cards.includes(card)).length) return false;
				return !current.hasSkill("twyujue_effect0") || !current.hasSkill("twyujue_effect1");
			});
		},
		async content(event, trigger, player) {
			const gainedCards = trigger.getg(player);
			const targets = game.filterPlayer((current) => {
				if (current === player) return false;
				const evt = trigger.getl(current);
				if (!evt || !evt.cards2 || !evt.cards2.filter((card) => gainedCards.includes(card)).length) return false;
				return !current.hasSkill("twyujue_effect0") || !current.hasSkill("twyujue_effect1");
			}).sortBySeat();
			for (const target of targets) {
				if (!target.isIn()) continue;
				let count = 2;
				if (target.hasSkill("twyujue_effect0")) count--;
				if (target.hasSkill("twyujue_effect1")) count--;
				count = Math.min(count, trigger.getl(target).cards2.filter((card) => gainedCards.includes(card)).length);
				for (let index = 0; index < count; index++) {
					if ((await player.chooseBool({
						prompt: get.prompt("twyujue", target),
						prompt2: "可令其选择本回合内未选择过的一项：⒈弃置攻击范围内一名角色的一张牌。⒉下一次使用牌时，从牌堆中获得一张同类别的牌。",
						ai: () => get.attitude(player, target) > 0
					}).forResult()).bool) {
						player.logSkill("twyujue", target);
						const availableEffects = [0, 1];
						if (target.hasSkill("twyujue_effect0")) availableEffects.remove(0);
						if (target.hasSkill("twyujue_effect1")) availableEffects.remove(1);
						let effectIndex;
						if (availableEffects.length === 1) effectIndex = availableEffects[0];
						else if (availableEffects.length > 1) effectIndex = (await target.chooseControl({
							choiceList: ["弃置攻击范围内一名角色的一张牌", "下一次使用牌时，从牌堆中获得一张同类别的牌"],
							ai: (event, player) => game.hasPlayer((current) => player.inRange(current) && current.hasDiscardableCards(player, "he") && get.effect(current, { name: "guohe_copy2" }, player, player) > 0) ? 0 : 1
						}).forResult()).index;
						if (effectIndex != null) target.addTempSkill(`twyujue_effect${effectIndex}`);
						if (effectIndex === 0 && game.hasPlayer((current) => target.inRange(current) && current.hasDiscardableCards(target, "he"))) {
							const discardTargetResult = await target.chooseTarget({
								prompt: "弃置攻击范围内一名角色的一张牌",
								forced: true,
								filterTarget: (card, player, target) => player.inRange(target) && target.hasDiscardableCards(player, "he"),
								ai: (target) => get.effect(target, { name: "guohe_copy2" }, _status.event.player, _status.event.player)
							}).forResult();
							if (discardTargetResult.bool) {
								const discardTarget = discardTargetResult.targets[0];
								target.line(discardTarget, "green");
								await target.discardPlayerCard({
									target: discardTarget,
									position: "he",
									forced: true
								});
							}
						}
					}
					await game.delayx();
				}
			}
		},
		subSkill: {
			clear: { onremove: true },
			effect0: { charlotte: true },
			effect1: {
				charlotte: true,
				trigger: { player: "useCard" },
				usable: 1,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.unmarkSkill("twyujue_effect1");
					const type2 = get.type2(trigger.card, false);
					const card = get.cardPile2((card) => get.type2(card, false) === type2);
					if (card) await trigger.player.gain({
						cards: [card],
						animate: "gain2"
					});
				},
				mark: true,
				marktext: "爵",
				intro: { content: "使用下一张牌时，从牌堆中获得一张类型相同的牌" }
			}
		}
	},
	twyujue_give: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (!player.hasCards("he")) return false;
			const targets = game.filterPlayer((current) => current !== player && current.hasSkill("twyujue"));
			if (!targets.length) return false;
			for (const target of targets) {
				let num = 2;
				if (player.group === "qun" && target.hasZhuSkill("twfengqi", player)) num = 4;
				if (target.countMark("twyujue_clear") < num) return true;
			}
			return false;
		},
		selectCard() {
			const player = _status.event.player;
			const targets = game.filterPlayer((current) => current !== player && current.hasSkill("twyujue"));
			return [1, Math.max(...targets.map((target) => {
				let num = 2;
				if (player.group === "qun" && target.hasZhuSkill("twfengqi", player)) num = 4;
				return num - target.countMark("twyujue_clear");
			}))];
		},
		filterCard: true,
		filterTarget(card, player, target) {
			if (!target.hasSkill("twyujue")) return false;
			let num = 2;
			if (player.group === "qun" && target.hasZhuSkill("twfengqi", player)) num = 4;
			return num - target.countMark("twyujue_clear") >= Math.max(1, ui.selected.cards.length);
		},
		selectTarget() {
			const player = _status.event.player;
			return game.filterPlayer((current) => current !== player && current.hasSkill("twyujue")).length > 1 ? 1 : -1;
		},
		complexSelect: true,
		prompt() {
			const player = _status.event.player;
			const targets = game.filterPlayer((current) => current !== player && current.hasSkill("twyujue"));
			return `将任意张牌交给${get.translation(targets)}${targets.length > 1 ? "中的一人" : ""}`;
		},
		position: "he",
		discard: false,
		lose: false,
		delay: false,
		check(card) {
			if (ui.selected.cards.length) return 0;
			const player = _status.event.player;
			if (game.hasPlayer((current) => lib.skill.twyujue_give.filterTarget(null, player, current) && get.attitude(player, current) > 0)) {
				const value = get.value(card);
				if (value <= 0 && get.position(card) === "e") return 100 - value;
				if (!player.hasSkill("twyujue_effect1") && player.hasCard((cardx) => cardx !== card && player.getUseValue(cardx, null, true) > 0, "hs")) return 6 - get.value(card);
				if (!player.hasSkill("twyujue_effect0") && game.hasPlayer((current) => player.inRange(current) && current.hasDiscardableCards(player, "he") && get.effect(current, { name: "guohe_copy2" }, player, player) > 0)) return 5.5 - get.value(card);
			}
			return 0;
		},
		async content(event, trigger, player) {
			const { cards, target } = event;
			game.trySkillAudio("twyujue", target);
			const giveEvent = player.give(cards, target);
			target.addTempSkill("twyujue_clear");
			target.addMark("twyujue_clear", cards.length, false);
			await giveEvent;
		},
		ai: {
			order: 10,
			result: { target: 1 }
		}
	},
	twgezhi: {
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			if (!player.hasCards("h")) return false;
			const evt = event.getParent("phaseUse");
			if (!evt || evt.player !== player) return false;
			const type = get.type2(event.card, false);
			return !player.hasHistory("useCard", (evtx) => evtx !== event && get.type2(evtx.card, false) === type && evtx.getParent("phaseUse") === evt, event);
		},
		async cost(event, trigger, player) {
			if (!event.isMine() && !event.isOnline()) await game.delayx();
			event.result = await player.chooseCard({
				prompt: "是否发动【革制】重铸一张牌？",
				filterCard: lib.filter.cardRecastable,
				ai: (card) => 5.5 - get.value(card)
			}).forResult();
		},
		async content(event, trigger, player) {
			await player.recast(event.cards);
		},
		group: "twgezhi_buff",
		subSkill: {
			buff: {
				audio: "twgezhi",
				trigger: { player: "phaseUseEnd" },
				filter(event, player) {
					return player.getHistory("lose", (evt) => evt.getParent(3).name === "twgezhi" && evt.getParent("phaseUse") === event).length > 1;
				},
				async cost(event, trigger, player) {
					event.result = await player.chooseTarget({
						prompt: get.prompt("twgezhi"),
						prompt2: "你可以令一名角色选择获得一个其未获得过的效果：⒈攻击范围+2；⒉手牌上限+2；⒊加1点体力上限。",
						filterTarget: (_card, player, target) => !target.hasSkill("twgezhi_选项一") || !target.hasSkill("twgezhi_选项二") || !target.hasSkill("twgezhi_选项三"),
						ai: (target) => get.attitude(_status.event.player, target)
					}).forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					event.target = target;
					const controls = [
						"选项一",
						"选项二",
						"选项三"
					].filter((control) => !target.hasSkill(`twgezhi_${control}`));
					let control = controls[0];
					if (controls.length > 1) control = (await target.chooseControl({
						controls,
						choiceList: [
							"令自己的攻击范围+2",
							"令自己的手牌上限+2",
							"令自己的体力上限+1"
						],
						ai: () => {
							const player = _status.event.player;
							const controls = _status.event.controls;
							if (controls.includes("选项一") && game.hasPlayer((current) => (get.realAttitude || get.attitude)(player, current) < 0 && get.distance(player, current, "attack") > 1)) return "选项一";
							if (controls.includes("选项二") && player.needsToDiscard()) return "选项二";
							if (controls.includes("选项三")) return "选项三";
							return controls.randomGet();
						}
					}).forResult()).control;
					target.addSkill(`twgezhi_${control}`);
					if (control === "选项三") await target.gainMaxHp();
					await game.delayx();
				}
			},
			选项一: {
				charlotte: true,
				mod: { attackFrom(from, to, distance) {
					return distance - 2;
				} },
				mark: true,
				marktext: " +2 ",
				intro: { content: "攻击范围+2" }
			},
			选项二: {
				charlotte: true,
				mod: { maxHandcard(player, num) {
					return num + 2;
				} },
				mark: true,
				marktext: " +2 ",
				intro: { content: "手牌上限+2" }
			},
			选项三: {
				charlotte: true,
				mark: true,
				marktext: " +1 ",
				intro: { content: "体力上限+1" }
			}
		}
	},
	twfengqi: {
		locked: true,
		zhuSkill: true,
		trigger: { player: "twgezhi_buffAfter" },
		direct: true,
		filter(event, player) {
			if (!event.target || !event.target.isIn() || !player.hasZhuSkill("twfengqi", event.target)) return false;
			const target = event.target;
			return target.getStockSkills(true, true).some((skill) => {
				if (target.hasSkill(skill)) return false;
				var info = get.info(skill);
				return info && info.zhuSkill;
			});
		},
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			const target = trigger.target;
			if ((await target.chooseBool({
				prompt: get.prompt("twfengqi"),
				prompt2: "获得武将牌上的所有主公技"
			}).forResult()).bool) {
				target.logSkill("twfengqi", player);
				const skills = target.getStockSkills(true, true).filter((skill) => {
					if (target.hasSkill(skill)) return false;
					var info = get.info(skill);
					return info && info.zhuSkill;
				});
				target.addSkills(skills);
			}
		},
		ai: { combo: "twyujue" }
	},
	twsidai: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		locked: false,
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		filter(event, player) {
			const cards = player.getCards("h", { type: "basic" });
			if (!cards.length) return false;
			for (const card of cards) if (!game.checkMod(card, player, "unchanged", "cardEnabled2", player)) return false;
			return event.filterCard(get.autoViewAs({
				name: "sha",
				storage: { twsidai: true }
			}, cards), player, event);
		},
		viewAs: {
			name: "sha",
			storage: { twsidai: true }
		},
		filterCard: { type: "basic" },
		selectCard: -1,
		check: () => 1,
		onuse(result, player) {
			player.awakenSkill("twsidai");
			player.addTempSkill("twsidai_effect");
		},
		ai: {
			order: 2.9,
			result: { target(player, target) {
				if (get.attitude(player, target) >= 0) return -20;
				const cards = ui.selected.cards.slice(0);
				const names = [];
				for (const card of cards) names.add(card.name);
				if (names.length < player.hp) return 0;
				if (player.hasUnknown() && (player.identity !== "fan" || !target.isZhu)) return 0;
				return lib.card.sha.ai.result.target.apply(this, arguments);
			} }
		},
		mod: {
			cardUsable(card) {
				if (card.storage && card.storage.twsidai) return 1e400;
			},
			targetInRange(card) {
				if (card.storage && card.storage.twsidai) return true;
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				trigger: { source: "damageBegin1" },
				filter(event, player) {
					if (!event.card || !event.card.storage || !event.card.storage.twsidai || event.getParent().type !== "card") return false;
					for (const card of event.cards) if (card.name === "jiu") return true;
					return false;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.num *= 2;
					game.log(trigger.card, "的伤害值", "#y×2");
				},
				group: ["twsidai_tao", "twsidai_shan"]
			},
			tao: {
				trigger: { source: "damageSource" },
				filter(event, player) {
					if (!event.card || !event.card.storage || !event.card.storage.twsidai || !event.player.isIn()) return false;
					for (const card of event.cards) if (card.name === "tao") return true;
					return false;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.player.loseMaxHp();
				}
			},
			shan: {
				trigger: { player: "useCardToPlayered" },
				filter(event, player) {
					if (!event.card || !event.card.storage || !event.card.storage.twsidai || !event.target.isIn()) return false;
					for (const card of event.cards) if (card.name === "shan") return true;
					return false;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const target = trigger.target;
					if (!(await target.chooseToDiscard({
						position: "h",
						filterCard: { type: "basic" },
						prompt: `弃置一张基本牌，否则不能响应${get.translation(trigger.card)}`,
						ai: (card) => target.hasCard((cardx) => cardx !== card && get.name(cardx, target) === "shan", "hs") ? 12 - get.value(card) : 0
					}).forResult()).bool) trigger.directHit.add(trigger.target);
				}
			}
		}
	},
	twjieyu: {
		audio: 2,
		trigger: { player: ["phaseJieshuBegin", "damageEnd"] },
		round: 1,
		filter(event, player) {
			if (event.name !== "phaseJieshu") {
				const history = player.getHistory("damage");
				for (const historyEvent of history) {
					if (historyEvent === event) break;
					return false;
				}
				const all = player.actionHistory;
				for (let i = all.length - 2; i >= 0; i--) {
					if (all[i].damage.length) return false;
					if (all[i].isRound) break;
				}
			}
			return player.countCards("h") > 0 && !player.hasCard(function(card) {
				return !lib.filter.cardDiscardable(card, player, "twjieyu");
			}, "h");
		},
		check(event, player) {
			const cards = [];
			const names = [];
			for (const card of ui.discardPile.childNodes) if (get.type(card, null, false) === "basic" && !names.includes(card.name)) {
				cards.push(card);
				names.push(card.name);
			}
			if (!names.includes("shan") || !names.includes("tao")) return false;
			if (player.countCards("h", "shan") < 2 && player.countCards("h", "tao") < 1) return true;
			return false;
		},
		async content(event, trigger, player) {
			await player.discard({ cards: player.getCards("h") });
			const cards = [];
			const names = [];
			for (const card of ui.discardPile.childNodes) if (get.type(card, null, false) === "basic" && !names.includes(card.name)) {
				cards.push(card);
				names.push(card.name);
			}
			if (cards.length) await player.gain({
				cards,
				animate: "gain2"
			});
		}
	},
	twhanyu: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame"
		},
		forced: true,
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			const cards = [];
			for (const type of [
				"basic",
				"trick",
				"equip"
			]) {
				const card = get.cardPile2((card) => {
					return get.type2(card, false) === type;
				});
				if (card) cards.push(card);
			}
			if (cards.length) player.gain({
				cards,
				animate: "gain2"
			});
		}
	},
	twhengjiang: {
		audio: "hengjiang",
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			return !player.hasSkill("twhengjiang2") && event.targets.length == 1 && ["basic", "trick"].includes(get.type(event.card, null, false)) && player.isPhaseUsing() && game.hasPlayer(function(current) {
				return player.inRange(current) && lib.filter.targetEnabled2(event.card, player, current);
			});
		},
		prompt: "是否发动【横江】？",
		prompt2(event, player) {
			return "将" + get.translation(event.card) + "的目标改为" + get.translation(lib.skill.twhengjiang.logTarget(event, player));
		},
		logTarget(event, player) {
			return game.filterPlayer(function(current) {
				return player.inRange(current) && lib.filter.targetEnabled2(event.card, player, current);
			}).sortBySeat();
		},
		check(event, player) {
			var effect1 = get.effect(event.target, event.card, player, player);
			var effect2 = 0;
			for (var i of lib.skill.twhengjiang.logTarget(event, player)) effect2 += get.effect(i, event.card, player, player);
			return effect2 > effect1;
		},
		async content(event, trigger, player) {
			const targets = lib.skill.twhengjiang.logTarget(trigger, player);
			trigger.targets.length = 0;
			trigger.targets.addArray(targets);
			trigger.getParent().triggeredTargets1.length = 0;
			trigger.getParent().twhengjiang_buffed = true;
			player.addTempSkill("twhengjiang2", "phaseUseAfter");
		}
	},
	twhengjiang2: {
		charlotte: true,
		trigger: { player: "useCardAfter" },
		forced: true,
		popup: false,
		sourceSkill: "twhengjiang",
		filter(event, player) {
			return event.twhengjiang_buffed && game.hasPlayer2(function(current) {
				return current != player && (current.hasHistory("useCard", function(evt) {
					return evt.respondTo && evt.respondTo[1] == event.card;
				}) || current.hasHistory("respond", function(evt) {
					return evt.respondTo && evt.respondTo[1] == event.card;
				}));
			});
		},
		async content(event, trigger, player) {
			player.draw(game.countPlayer2((current) => {
				return current !== player && (current.hasHistory("useCard", (evt) => {
					return evt.respondTo && evt.respondTo[1] === trigger.card;
				}) || current.hasHistory("respond", (evt) => {
					return evt.respondTo && evt.respondTo[1] === trigger.card;
				}));
			}));
		}
	},
	twyuanhu: {
		audio: "yuanhu",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCard({ type: "equip" }, "eh");
		},
		filterCard: { type: "equip" },
		filterTarget(card, player, target) {
			var card = ui.selected.cards[0];
			return target.canEquip(card);
		},
		discard: false,
		lose: false,
		prepare: "give",
		position: "he",
		check(card) {
			if (get.position(card) == "h") return 9 - get.value(card);
			return 7 - get.value(card);
		},
		logAudio(event, player) {
			return "yuanhu" + Math.min(get.equipNum(event.cards[0]), 3) + ".mp3";
		},
		async content(event, trigger, player) {
			const { target, cards: [card] } = event;
			await target.equip(card);
			switch (get.subtype(card)) {
				case "equip1":
					if (game.hasPlayer(function(current) {
						return current != target && get.distance(target, current) == 1 && current.countCards("hej") > 0;
					})) {
						const result = await player.chooseTarget(true, "弃置一名距离" + get.translation(target) + "为1的角色区域内的一张牌", function(card, player, target) {
							var current = _status.event.current;
							return current != target && get.distance(current, target) == 1 && current.countCards("hej") > 0;
						}).set("current", target).set("ai", function(target) {
							var player = _status.event.player;
							return get.effect(target, { name: "guohe_copy" }, player, player);
						}).forResult();
						if (result?.bool) {
							const targetx = result.targets[0];
							player.line(targetx);
							await player.discardPlayerCard(targetx, true, "hej");
						}
					}
					break;
				case "equip2":
					await target.draw();
					break;
				case "equip3":
				case "equip4":
				case "equip5":
				case "equip6": await target.recover();
			}
			if (target.hp <= player.hp || target.countCards("h") <= player.countCards("h")) {
				await player.draw();
				player.addTempSkill("twyuanhu_end");
			}
		},
		ai: {
			order: 10,
			result: {
				player(player, target) {
					if (get.attitude(player, target) == 0) return 0;
					if (!ui.selected.cards.length) return;
					var eff = get.effect(target, ui.selected.cards[0], player, player), sub = get.subtype(ui.selected.cards[0], false);
					if (target == player) eff += 4;
					else {
						var hp = player.hp, hs = player.countCards("h", (card) => card != ui.selected.cards[0]);
						var tp = target.hp, ts = target.countCards("h");
						if (sub == "equip2") ts++;
						if (tp < target.maxHp && (sub == "equip3" || sub == "equip4" || sub == "equip5" || sub == "equip6")) tp++;
						if (tp <= hp || ts <= hs) eff += 2;
					}
					if (sub == "equip1") {
						var list = game.filterPlayer(function(current) {
							return current != target && get.distance(target, current) == 1 && current.countCards("hej") < 0;
						}).map(function(i) {
							return get.effect(i, { name: "guohe_copy" }, player, player);
						}).sort((a, b) => b - a);
						if (list.length) eff += list[0];
					}
					return eff;
				},
				target(player, target) {
					if (!ui.selected.cards.length) return 0;
					var sub = get.subtype(ui.selected.cards[0], false);
					var eff = get.effect(target, ui.selected.cards[0], player, target);
					if (sub == "equip2") eff += get.effect(target, { name: "draw" }, target, target);
					if (target.isDamaged() && (sub == "equip3" || sub == "equip4" || sub == "equip5" || sub == "equip6")) eff += get.recoverEffect(target, player, player);
					return eff;
				}
			}
		},
		subSkill: { end: {
			trigger: { player: "phaseJieshuBegin" },
			charlotte: true,
			filter(event, player) {
				return player.hasSkill("twyuanhu") && player.hasCard({ type: "equip" }, "eh");
			},
			async cost(event, trigger, player) {
				event.result = await player.chooseCardTarget({
					prompt: get.prompt("twyuanhu"),
					prompt2: "将一张装备牌置入一名角色的装备区内。若此牌为：武器牌，你弃置与其距离为1的另一名角色区域的一张牌；防具牌，其摸一张牌；坐骑牌，其回复1点体力；宝物牌，你选择基本牌或普通锦囊牌从牌堆中获得一张，其获得另一类型的一张牌。然后若其体力值或手牌数不大于你，则你可摸一张牌。",
					filterCard: lib.skill.twyuanhu.filterCard,
					filterTarget: lib.skill.twyuanhu.filterTarget,
					position: "he",
					ai1: lib.skill.twyuanhu.check,
					ai2(target) {
						var player = _status.event.player;
						return get.effect(target, "twyuanhu", player, player);
					}
				}).forResult();
				event.result.skill_popup = false;
			},
			async content(event, trigger, player) {
				const { cards, targets } = event;
				const result = {
					cards,
					targets,
					skill: "twyuanhu"
				};
				await player.useResult(result, event);
			}
		} }
	},
	twjuezhu: {
		audio: 2,
		limited: true,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.hasEnabledSlot(3) || player.hasEnabledSlot(4);
		},
		skillAnimation: true,
		animationColor: "water",
		async cost(event, trigger, player) {
			let list = [3, 4].filter((num) => player.hasEmptySlot(num)).map((num) => `equip${num}`);
			if (list.length > 1) {
				const prompt = `###${get.prompt(event.skill)}###废除一个装备栏并选择一名角色，令其获得〖飞影〗并废除判定区`;
				const { bool, targets, links } = await player.chooseButtonTarget({
					createDialog: [prompt, [list.map((i) => [i, get.translation(i)]), "tdnodes"]],
					filterTarget(card, player, target) {
						return !target.hasSkill("feiying");
					},
					ai1(button) {
						return Math.random();
					},
					ai2(target) {
						if (player.hasUnknown()) return 0;
						return get.attitude(player, target);
					}
				}).forResult();
				if (bool) event.result = {
					bool: true,
					targets,
					cost_data: links[0]
				};
			} else {
				const prompt = `###${get.prompt(event.skill)}###废除${get.translation(list[0])}栏并选择一名角色，令其获得〖飞影〗并废除判定区`;
				event.result = await player.chooseTarget(prompt, [1, 2], function(card, player, target) {
					return !ui.selected.targets.length && !target.hasSkill("feiying");
				}).set("multitarget", true).set("promptbar", "none").set("ai", function(target) {
					if (player.hasUnknown()) return 0;
					return get.attitude(player, target);
				}).forResult();
				event.result.cost_data = list[0];
			}
		},
		async content(event, trigger, player) {
			const { targets: [target], cost_data: equip } = event;
			player.awakenSkill(event.name);
			await player.disableEquip(equip);
			await target.disableJudge();
			player.addSkill(`${event.name}_restore`);
			player.markAuto(`${event.name}_restore`, [[target, equip]]);
			target.addSkills("feiying");
		},
		subSkill: { restore: {
			audio: "twjuezhu",
			trigger: { global: "die" },
			forced: true,
			charlotte: true,
			filter(event, player) {
				for (let i of player.getStorage("twjuezhu_restore")) if (i[0] == event.player && player.hasDisabledSlot(i[1])) return true;
				return false;
			},
			async content(event, trigger, player) {
				let list = [];
				for (let i of player.getStorage("twjuezhu_restore")) if (i[0] == trigger.player && player.hasDisabledSlot(i[1])) list.push(i[1]);
				await player.enableEquip(list);
			}
		} },
		derivation: "feiying"
	},
	twfengpo: {
		audio: "fengpo",
		trigger: { player: "useCardToPlayered" },
		logTarget: "target",
		filter(event, player) {
			return (event.card.name === "sha" || event.card.name === "juedou") && event.targets.length === 1 && event.target.hasCards("h");
		},
		onremove: true,
		async content(event, trigger, player) {
			const target = trigger.target;
			event.target = target;
			await player.viewHandcards(target);
			const num = target.countCards("h", player.storage.twfengpo ? { color: "red" } : { suit: "diamond" });
			if (!num) return;
			if ((await player.chooseControl({ choiceList: [`摸${num}张牌`, `令${get.translation(trigger.card)}的伤害值基数+${num}`] }).forResult()).index !== 0) {
				trigger.getParent().baseDamage += num;
				return;
			}
			await player.draw(num);
		},
		group: "twfengpo_kill",
		subSkill: { kill: {
			audio: "fengpo",
			trigger: { source: "die" },
			forced: true,
			filter: (event, player) => !player.storage.twfengpo,
			skillAnimation: true,
			animationColor: "fire",
			async content(event, trigger, player) {
				player.storage.twfengpo = true;
				player.popup("凤魄");
				game.log(player, "恢复了技能", "#g【凤魄】");
			}
		} }
	},
	twmouzhu: {
		audio: "mouzhu",
		enable: "phaseUse",
		usable: 1,
		filterTarget: lib.filter.notMe,
		async contentBefore(event, trigger, player) {
			const target = event.targets[0], evt = event.getParent();
			evt._target = target;
			evt.given_map = /* @__PURE__ */ new Map();
			const list = game.filterPlayer(function(current) {
				return current != player && current != target && current.hp <= player.hp;
			});
			if (!list.length) {
				await player.loseHp();
				evt.finish();
			} else {
				evt.targets = list.sortBySeat();
				player.line(list);
			}
		},
		async content(event, trigger, player) {
			const target = event.target;
			if (!player.isIn() || !target.countGainableCards(player, "h")) return;
			const result = await target.chooseToGive(player, "h").set("ai", (card) => {
				const { player, target } = get.event();
				if (get.attitude(player, target) > 0) return 7 - get.value(card);
				return 0;
			}).forResult();
			if (!result?.bool || !result.cards?.length) game.log(target, "拒绝给牌");
			else {
				target.addExpose(.1);
				event.getParent().given_map ??= /* @__PURE__ */ new Map();
				event.getParent().given_map.set(target, result.cards);
			}
		},
		async contentAfter(event, trigger, player) {
			event.getParent().given_map ??= /* @__PURE__ */ new Map();
			let num = Array.from(event.getParent().given_map.values()).flat().length;
			if (!num) {
				await player.loseHp();
				await game.doAsyncInOrder(event.targets, async (target) => {
					await target.loseHp();
				});
			} else {
				const target = event.getParent()._target;
				let list = ["sha", "juedou"].filter((name) => player.canUse(get.autoViewAs({ name }, []), target, false)), result;
				if (!list.length) return;
				else if (list.length == 1) result = { control: list[0] };
				else result = await target.chooseControl(list).set("prompt", "谋诛：视为被" + get.translation(player) + "使用一张…").set("prompt2", "（伤害值基数：" + num + "）").set("ai", function(event, target) {
					const player = event.player;
					if (target.hasShan() || get.effect(target, { name: "sha" }, player, target) > 0) return "sha";
					if (get.effect(target, { name: "juedou" }, player, target) > 0) return "juedou";
					return "sha";
				}).forResult();
				if (result?.control && lib.card[result.control]) await player.useCard({
					name: result.control,
					isCard: true
				}, false, target).set("baseDamage", num);
			}
		},
		ai: {
			order: 9,
			result: { target(player, target) {
				if (get.attitude(player, target) >= 0) return 0;
				var list = game.filterPlayer(function(current) {
					return current != player && current != target && current.hp <= player.hp;
				});
				if (!list.length) return 0;
				return -Math.min(-get.effect(target, { name: "sha" }, player, target), -get.effect(target, { name: "juedou" }, player, target)) * list.reduce(function(num, current) {
					return num + (2 + get.sgn(get.attitude(current, player)));
				}, 0);
			} }
		}
	},
	twyanhuo: {
		audio: "yanhuo",
		trigger: { player: "die" },
		forceDie: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			return player.hasCards("he") && game.hasPlayer((current) => current !== player && current.hasCards("h"));
		},
		async cost(event, trigger, player) {
			const num = player.countCards("he");
			const str = get.cnNumber(num);
			const choiceList = [`令一名其他角色弃置${str}张牌`];
			if (num > 1) choiceList.push(`令至多${str}名其他角色各弃置一张牌`);
			const controlResult = await player.chooseControl({
				controls: ["cancel2"],
				choiceList,
				prompt: get.prompt("twyanhuo")
			}).set("forceDie", true).forResult();
			if (controlResult.control === "cancel2") {
				event.result = { bool: false };
				return;
			}
			const selectTarget = controlResult.index === 0 ? 1 : num;
			const discardNum = controlResult.index === 0 ? num : 1;
			const targetResult = await player.chooseTarget({
				selectTarget: [1, selectTarget],
				forced: true,
				prompt: "请选择【延祸】的目标",
				filterTarget: (_card, player, target) => target !== player && target.hasCards("he"),
				ai: (target) => -get.attitude(_status.event.player, target)
			}).set("forceDie", true).forResult();
			event.result = {
				bool: targetResult.bool,
				targets: targetResult.targets,
				cost_data: discardNum
			};
		},
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			for (const target of targets) await target.chooseToDiscard({
				forced: true,
				position: "he",
				selectCard: event.cost_data
			});
		}
	},
	twshenxing: { mod: {
		globalFrom(player, target, distance) {
			for (var i of player.getCards("e", function(card) {
				return !ui.selected.cards.includes(card);
			})) {
				var type = get.subtype(i);
				if (type == "equip3" || type == "equip4" || type == "equip6") return distance;
			}
			return distance - 1;
		},
		maxHandcard(player, distance) {
			for (var i of player.getCards("e", function(card) {
				return !ui.selected.cards.includes(card);
			})) {
				var type = get.subtype(i);
				if (type == "equip3" || type == "equip4" || type == "equip6") return distance;
			}
			return distance + 1;
		}
	} },
	twdaoji: {
		audio: "daoji",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCard(lib.skill.twdaoji.filterCard, "he");
		},
		filterCard(card) {
			return get.type(card) !== "basic";
		},
		position: "he",
		filterTarget(card, player, target) {
			return target !== player && player.inRange(target) && target.hasCard((card) => lib.filter.canBeGained(card, target, player), "he");
		},
		check(card) {
			return 8 - get.value(card);
		},
		async content(event, trigger, player) {
			const target = event.target;
			const result = await player.gainPlayerCard({
				target,
				position: "he",
				forced: true
			}).forResult();
			if (result.bool && result.cards && result.cards.length === 1) {
				const card = result.cards[0];
				if (player.getCards("h").includes(card)) {
					const type = get.type(card);
					if (type === "basic") await player.draw();
					else if (type === "equip") {
						if (player.hasUseTarget(card)) await player.chooseUseTarget({
							card,
							nopopup: true,
							forced: true
						}).forResult();
						await target.damage({ nocard: true });
					}
				}
			}
		},
		ai: {
			order: 6,
			result: { target(player, target) {
				var eff = get.effect(target, { name: "shunshou_copy2" }, player, target);
				if (target.countCards("e") > 0) eff += get.damageEffect(target, player, target);
				return eff;
			} }
		}
	},
	xinzhenjun: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.hasCards("he");
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseCardTarget({
				filterCard: true,
				filterTarget: lib.filter.notMe,
				position: "he",
				prompt: get.prompt2(event.skill),
				ai1: (card) => {
					const player = _status.event.player;
					if (card.name === "sha" && get.color(card) === "red") {
						if (game.players.some((current) => current !== player && get.attitude(player, current) > 0 && current.hasValueTarget(card))) return 7;
						return 0;
					}
					return 7 - get.value(card);
				},
				ai2: (target) => {
					const player = _status.event.player;
					const card = ui.selected.cards[0];
					const att = get.attitude(player, target);
					if (get.value(card) < 0) return -att * 2;
					if (target.hasCards("h", {
						name: "sha",
						color: "red"
					}) || target.hasSkill("wusheng") || target.hasSkill("new_rewusheng") || target.hasSkill("wushen") || card.name === "sha" && get.color(card) === "red" && target.hasValueTarget(card)) return att * 2;
					let eff = 0;
					game.countPlayer((current) => {
						if (target !== current && get.distance(target, current, "attack") > 1) return;
						const eff2 = get.damageEffect(current, player, player);
						if (eff2 > eff) eff = eff2;
					});
					if (att > 0 && eff > 0) eff += 2 * att;
					return eff;
				}
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.give(event.cards, target);
			if ((await target.chooseToUse({
				filterCard: (card, player, event) => {
					return get.name(card) === "sha" && get.color(card) !== "black" && lib.filter.cardEnabled(card, player, event);
				},
				prompt: `请使用一张不为黑色的【杀】，否则${get.translation(player)}可以对你或你攻击范围内的一名其他角色造成1点伤害`
			}).forResult()).bool) {
				let num = 1;
				game.countPlayer2((current) => {
					current.getHistory("damage", (evt) => {
						if (evt.getParent(evt.notLink() ? 4 : 8) === event) num += evt.num;
					});
				});
				await player.draw(num);
				return;
			}
			const targetResult = await player.chooseTarget({
				prompt: `是否对${get.translation(target)}或其攻击范围内的一名角色造成1点伤害？`,
				filterTarget: (card, player, target) => target === _status.event.targetx || _status.event.targetx.inRange(target),
				ai: (target) => {
					const player = _status.event.player;
					return get.damageEffect(target, player, player);
				}
			}).set("targetx", target).forResult();
			if (targetResult.bool) {
				player.line(targetResult.targets);
				await targetResult.targets[0].damage({ nocard: true });
			}
		}
	},
	twmoukui: {
		audio: "moukui",
		trigger: { player: "useCardToPlayered" },
		preHidden: true,
		filter(event, player) {
			return event.card && event.card.name === "sha";
		},
		async cost(event, trigger, player) {
			const list = ["选项一"];
			if (trigger.target.hasDiscardableCards(player, "he")) list.push("选项二");
			list.push("背水！");
			list.push("cancel2");
			const result = await player.chooseControl({
				controls: list,
				choiceList: [
					"摸一张牌",
					`弃置${get.translation(trigger.target)}的一张牌`,
					"背水！依次执行以上两项。然后若此【杀】未令其进入濒死状态，则其弃置你的一张牌。"
				],
				prompt: get.prompt(event.skill, trigger.target)
			}).setHiddenSkill(event.skill).forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: result.control,
				targets: [trigger.target]
			};
		},
		async content(event, trigger, player) {
			const target = trigger.target;
			const control = event.cost_data;
			if (control === "选项一" || control === "背水！") await player.draw();
			if (control === "选项二" || control === "背水！") await player.discardPlayerCard({
				target,
				position: "he",
				forced: true
			}).forResult();
			if (control === "背水！") {
				player.addTempSkill("twmoukui_effect");
				const evt = trigger.getParent();
				if (!evt.twmoukui_effect) evt.twmoukui_effect = [];
				evt.twmoukui_effect.add(target);
			}
		},
		subSkill: { effect: {
			trigger: { player: "useCardAfter" },
			charlotte: true,
			forced: true,
			filter(event, player) {
				return event.twmoukui_effect && event.twmoukui_effect.filter((current) => {
					return current.isIn() && !current.hasHistory("damage", (evt) => {
						return evt._dyinged && evt.card === event.card;
					});
				}).length > 0;
			},
			async content(event, trigger, player) {
				const list = trigger.twmoukui_effect.filter((current) => {
					return current.isIn() && !current.hasHistory("damage", (evt) => {
						return evt._dyinged && evt.card === trigger.card;
					});
				}).sortBySeat();
				for (const target of list) {
					const discardEvent = target.discardPlayerCard({
						target: player,
						position: "he",
						forced: true
					});
					discardEvent.boolline = true;
					await discardEvent;
				}
			}
		} }
	},
	twfuhan: {
		audio: "fuhan",
		trigger: { player: "phaseZhunbeiBegin" },
		limited: true,
		skillAnimation: true,
		animationColor: "orange",
		filter(event, player) {
			return player.countMark("fanghun") > 0;
		},
		prompt(event, player) {
			var num = Math.max(2, player.storage.fanghun);
			num = Math.min(num, 8);
			return get.prompt("twfuhan") + "（体力上限：" + num + "）";
		},
		check(event, player) {
			if (player.storage.fanghun >= Math.min(4, player.maxHp)) return true;
			if (player.hp <= 2 && player.storage.fanghun >= 3) return true;
			return false;
		},
		async content(event, trigger, player) {
			let num = Math.max(2, player.storage.fanghun);
			num = Math.min(num, 8);
			player.removeMark("fanghun", player.storage.fanghun);
			player.awakenSkill(event.name);
			let list = [];
			if (_status.characterlist) for (let i = 0; i < _status.characterlist.length; i++) {
				var name = _status.characterlist[i];
				if (lib.character[name][1] == "shu") list.push(name);
			}
			else if (_status.connectMode) list = get.charactersOL(function(i) {
				return lib.character[i][1] != "shu";
			});
			else list = get.gainableCharacters(function(info) {
				return info[1] == "shu";
			});
			var players = game.players.concat(game.dead);
			for (var i = 0; i < players.length; i++) {
				list.remove(players[i].name);
				list.remove(players[i].name1);
				list.remove(players[i].name2);
			}
			list.remove("zhaoxiang");
			const result = await player.chooseButton(["扶汉：选择获得一张武将牌上的所有技能", [list.randomGets(5), "character"]], true).forResult();
			if (result?.links) {
				var name = result.links[0];
				player.flashAvatar("twhuashen", name);
				game.log(player, "获得了", "#y" + get.translation(name), "的所有技能");
				await player.addSkills(lib.character[name][3]);
			}
			num = num - player.maxHp;
			if (num > 0) await player.gainMaxHp(num);
			else await player.loseMaxHp(-num);
			await player.recover();
			var card = get.cardPile("meiyingqiang", "field");
			if (card) await player.gain(card, "gain2", "log");
		},
		ai: { combo: "refanghun" }
	},
	twqueshi: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame"
		},
		forced: true,
		locked: false,
		filter(event, player) {
			return (event.name != "phase" || game.phaseNumber == 0) && player.hasEquipableSlot(1);
		},
		async content(event, trigger, player) {
			if (!lib.inpile.includes("meiyingqiang")) {
				lib.inpile.push("meiyingqiang");
				player.equip(game.createCard("meiyingqiang", "diamond", 12));
			} else {
				const card = get.cardPile((card) => {
					return card.name === "meiyingqiang" && !player.getEquips(1).includes(card);
				}, "field");
				if (card) player.equip(card);
			}
		}
	},
	meiyingqiang: {
		equipSkill: true,
		trigger: {
			player: ["loseAfter"],
			global: [
				"equipAfter",
				"addJudgeAfter",
				"gainAfter",
				"loseAsyncAfter",
				"addToExpansionAfter"
			]
		},
		filter(event, player) {
			if (player == _status.currentPhase) return false;
			var evt = event.getl(player);
			if (!evt || !evt.cards2 || !evt.cards2.length) return false;
			var list = player.getHistory("lose", function(evt) {
				return evt.cards2 && evt.cards2.length;
			});
			if (event.name == "lose") {
				if (list.indexOf(event) != 0) return false;
			} else if (!player.hasHistory("lose", function(evt) {
				return evt.getParent() == event && list.indexOf(evt) == 0;
			})) return false;
			return _status.connectMode || !lib.config.skip_shan || player.hasSha();
		},
		direct: true,
		async content(event, trigger, player) {
			if (trigger.delay === false) game.delayx();
			player.chooseToUse({
				prompt: "梅影枪：是否使用一张【杀】？",
				filterCard(card) {
					if (get.name(card) !== "sha") return false;
					return lib.filter.cardEnabled.apply(this, arguments);
				}
			}).set("addCount", false).set("logSkill", "meiyingqiang");
		}
	},
	cuijin: {
		audio: 2,
		trigger: { global: "useCard" },
		filter(event, player) {
			return event.card.name === "sha" && (event.player === player || player.inRange(event.player)) && player.hasCards("he");
		},
		checkx(event, player) {
			const nature = get.nature(event.card);
			get.damageEffect(event.player, player, player);
			let damageBonus = 0, mayDamage = 0, odds = -1;
			for (let tar of event.targets) {
				if (event.player.hasSkillTag("jueqing", false, tar) || tar.hasSkillTag("filterDamage", null, {
					player: event.player,
					card: event.card
				})) continue;
				const hitOdds = 1 - tar.mayHaveShan(player, "use", true, "odds");
				if (hitOdds >= 1 || event.player.hasSkillTag("directHit_ai", true, {
					target: tar,
					card: event.card
				}, true)) damageBonus += get.damageEffect(tar, event.player, player, nature);
				else {
					odds = Math.max(odds, hitOdds);
					mayDamage += hitOdds * get.damageEffect(tar, event.player, player, nature);
				}
			}
			if (damageBonus) return damageBonus;
			if (!mayDamage || odds < 0) return get.damageEffect(event.player, player, player);
			return mayDamage + (1 - odds) * get.damageEffect(event.player, player, player);
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseToDiscard("chooseonly", "he", get.prompt(event.skill, trigger.player), `弃置一张牌并令${get.translation(trigger.player)}使用的${get.translation(trigger.card)}伤害+1，但若其未造成伤害，则你对其造成1点伤害。`).set("ai", function(card) {
				const goon = get.event().goon;
				if (goon) return goon - get.value(card);
				return 0;
			}).set("goon", (() => {
				return lib.skill.cuijin.checkx(trigger, player) * player.countCards("he") / 10;
			})()).forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.discard(event.cards);
			if (typeof trigger.baseDamage !== "number") trigger.baseDamage = 1;
			trigger.baseDamage++;
			player.addTempSkill("cuijin_damage");
			player.markAuto("cuijin_damage", [trigger.card]);
		},
		subSkill: { damage: {
			trigger: { global: "useCardAfter" },
			forced: true,
			popup: false,
			charlotte: true,
			onremove: true,
			filter(event, player) {
				return player.getStorage("cuijin_damage").includes(event.card);
			},
			async content(event, trigger, player) {
				player.unmarkAuto(event.name, [trigger.card]);
				if (!player.getStorage(event.name).length) player.removeSkill(event.name);
				if (trigger.player.isIn() && !game.hasPlayer2(function(current) {
					return current.hasHistory("damage", function(evt) {
						return evt.card === trigger.card;
					});
				})) {
					player.line(trigger.player, "green");
					await player.draw();
					await trigger.player.damage();
				}
			}
		} }
	},
	jintao: {
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha") return num + 1;
			},
			targetInRange(card) {
				if (card.name == "sha") return true;
			}
		},
		audio: 2,
		trigger: { player: "useCard" },
		forced: true,
		filter(event, player) {
			if (event.card.name != "sha") return false;
			var evt = event.getParent("phaseUse");
			if (!evt || evt.player != player) return false;
			var index = player.getHistory("useCard", function(evtx) {
				return evtx.card.name == "sha" && evtx.getParent("phaseUse") == evt;
			}).indexOf(event);
			return index == 0 || index == 1;
		},
		async content(event, trigger, player) {
			const evt = trigger.getParent("phaseUse");
			if (player.getHistory("useCard", (evtx) => {
				return evtx.card.name === "sha" && evtx.getParent("phaseUse") === evt;
			}).indexOf(trigger) === 0) {
				game.log(trigger.card, "伤害+1");
				if (typeof trigger.baseDamage !== "number") trigger.baseDamage = 1;
				trigger.baseDamage++;
			} else {
				game.log(trigger.card, "不可被响应");
				trigger.directHit.addArray(game.players);
			}
		}
	},
	equan: {
		audio: 2,
		trigger: { global: "damageEnd" },
		forced: true,
		filter(event, player) {
			return player == _status.currentPhase && event.player.isIn();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			trigger.player.addMark("equan", trigger.num);
		},
		group: ["equan_block", "equan_lose"],
		marktext: "毒",
		intro: {
			name: "恶泉(毒)",
			name2: "毒"
		},
		subSkill: {
			lose: {
				audio: "equan",
				trigger: { player: "phaseZhunbeiBegin" },
				forced: true,
				filter() {
					return game.hasPlayer((current) => current.hasMark("equan"));
				},
				logTarget() {
					return game.filterPlayer((current) => current.hasMark("equan"));
				},
				async content(event, trigger, player) {
					game.countPlayer((current) => {
						const num = current.countMark("equan");
						if (num) {
							current.removeMark("equan", num);
							current.loseHp(num);
						}
					});
				}
			},
			block: {
				trigger: { global: "dyingBegin" },
				forced: true,
				logTarget: "player",
				filter(event, player) {
					var evt = event.getParent(2);
					return evt.name == "equan_lose" && evt.player == player;
				},
				async content(event, trigger, player) {
					trigger.player.addTempSkill("equan_baiban");
				}
			},
			baiban: {
				charlotte: true,
				inherit: "baiban"
			}
		}
	},
	manji: {
		audio: 2,
		trigger: { global: "loseHpAfter" },
		forced: true,
		filter(event, player) {
			return player != event.player && (player.hp >= event.player.hp || player.isDamaged());
		},
		logTarget: "player",
		async content(event, trigger, player) {
			if (player.hp <= trigger.player.hp) player.recover();
			if (player.hp >= trigger.player.hp) player.draw();
		},
		ai: { combo: "equan" }
	},
	beini: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target.hp >= player.hp;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const str = get.translation(target);
			const { index } = await player.chooseControl({
				choiceList: [`摸两张牌，然后令${str}视为对自己使用【杀】`, `令${str}摸两张牌，然后视为对其使用【杀】`],
				ai: () => {
					const evt = _status.event.getParent();
					const player = evt.player;
					const target = evt.target;
					const card = {
						name: "sha",
						isCard: true
					};
					const att = get.attitude(player, target) > 0;
					if (!target.canUse(card, player, false) || get.effect(player, card, target, player) >= 0) return 0;
					if (att && (!player.canUse(card, target, false) || get.effect(target, card, player, player) >= 0)) return 1;
					if (target.hasSkill("nogain") && player.canUse(card, target, false) && get.effect(target, card, player, player) > 0) return 1;
					if (player.hasShan()) return 0;
					if (att && target.hasShan()) return 1;
					return 0;
				}
			}).forResult();
			const list = [player, target];
			if (index === 1) list.reverse();
			await list[0].draw(2);
			if (!list[1].isIn() || !list[0].isIn() || !list[1].canUse("sha", list[0], false)) return;
			await list[1].useCard({
				card: {
					name: "sha",
					isCard: true
				},
				targets: [list[0]],
				addCount: false,
				noai: true
			});
		},
		ai: {
			order: 5,
			expose: 0,
			result: { player(player, target) {
				const card = {
					name: "sha",
					isCard: true
				};
				const att = get.attitude(player, target) > 0;
				if (!target.canUse(card, player, false) || get.effect(player, card, target, player) >= 0) return 2;
				if (att && (!player.canUse(card, target, false) || get.effect(target, card, player, player) >= 0)) return 2;
				if (target.hasSkill("nogain") && player.canUse(card, target, false)) return get.effect(target, card, player, player);
				if (player.hasShan()) return 1;
				if (att && target.hasShan()) return 1;
				return 0;
			} }
		}
	},
	dingfa: {
		audio: 2,
		trigger: { player: "phaseDiscardAfter" },
		filter(event, player) {
			let num = 0;
			player.getHistory("lose", (evt) => {
				num += evt.cards2.length;
			});
			return num >= player.hp;
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget(get.prompt(event.name.slice(0, -5)), "操作提示：选择自己以回复体力，或选择其他角色以造成伤害", (card, player, target) => {
				return target == player ? player.isDamaged() : true;
			}).set("ai", (target) => {
				const player = get.player();
				return target != player ? get.damageEffect(target, player, player) : get.recoverEffect(player, player, player);
			}).forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (target == player) await player.recover();
			else await target.damage();
		}
	},
	dz_mantianguohai: { mod: {
		ignoredHandcard(card, player) {
			if (get.name(card) == "dz_mantianguohai") return true;
		},
		cardDiscardable(card, player, name) {
			if (name == "phaseDiscard" && get.name(card) == "dz_mantianguohai") return false;
		}
	} },
	twmiaolve: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: ["enterGame", "damageEnd"]
		},
		filter(event, player) {
			if (event.name == "damage") return event.num > 0;
			return event.name != "phase" || game.phaseNumber == 0;
		},
		getIndex(event, player) {
			return event.num || 1;
		},
		async cost(event, trigger, player) {
			if (trigger.name == "damage") {
				const list = ["dz_mantianguohai"];
				list.addArray(get.zhinangs());
				const result = await player.chooseButton([get.prompt(event.skill), [list, "vcard"]]).set("ai", (button) => {
					const player = get.player();
					if (button.link[2] == "dz_mantianguohai" && player.countCards("hs", "dz_mantianguohai") < 2) return 10;
					else if (player.countCards("hs", button.link[2]) == 1) return 4 + get.value({ name: button.link[2] });
					return get.value({ name: button.link[2] });
				}).forResult();
				event.result = {
					bool: result?.bool,
					cost_data: result?.links
				};
			} else event.result = { bool: true };
		},
		async content(event, trigger, player) {
			if (trigger.name == "damage") {
				const name = event.cost_data[0][2];
				if (name == "dz_mantianguohai") {
					if (!lib.inpile.includes("dz_mantianguohai")) lib.inpile.add("dz_mantianguohai");
					if (!_status.dz_mantianguohai_suits) _status.dz_mantianguohai_suits = lib.suit.slice(0);
					if (_status.dz_mantianguohai_suits.length) await player.gain(game.createCard2("dz_mantianguohai", _status.dz_mantianguohai_suits.randomRemove(), 5), "gain2");
					else {
						const card = get.cardPile((card) => card.name == name);
						if (card) await player.gain(card, "gain2");
					}
					await player.draw();
				} else {
					const card = get.cardPile((card) => card.name == name);
					if (card) await player.gain(card, "gain2");
				}
			} else {
				if (!lib.inpile.includes("dz_mantianguohai")) lib.inpile.add("dz_mantianguohai");
				if (!_status.dz_mantianguohai_suits) _status.dz_mantianguohai_suits = lib.suit.slice(0);
				const list = _status.dz_mantianguohai_suits.randomRemove(2).map((i) => game.createCard2("dz_mantianguohai", i, 5));
				if (list.length) await player.gain(list, "gain2", "log");
			}
		}
	},
	twyingjia: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		skillAnimation: true,
		animationColor: "wood",
		init(player, skill) {
			player.addSkill(skill + "_mark");
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_mark");
		},
		filter(event, player) {
			if (!player.countCards("h", (card) => {
				if (_status.connectMode) return true;
				return lib.filter.cardDiscardable(card, player);
			})) return false;
			let bool = false;
			const history = player.getHistory("useCard"), map = {};
			for (const evt of history) if (get.type2(evt.card) == "trick") {
				if (!map[evt.card.name]) map[evt.card.name] = true;
				else {
					bool = true;
					break;
				}
			}
			return bool;
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseCardTarget({
				prompt: get.prompt(event.skill),
				prompt2: "弃置一张手牌并令一名角色进行一个额外回合",
				filterCard: lib.filter.cardDiscardable,
				filterTarget: true,
				ai1(card) {
					if (card.name == "dz_mantianguohai") return .1;
					return 10 - get.value(card);
				},
				ai2(target) {
					if (target.hasJudge("lebu")) return -1;
					const player = get.player();
					if (get.attitude(player, target) > 4) return get.threaten(target) / Math.sqrt(target.hp + 1) / Math.sqrt(target.countCards("h") + 1);
					return -1;
				}
			}).forResult();
		},
		async content(event, trigger, player) {
			const { targets: [target], cards } = event;
			await player.discard({ cards });
			target.insertPhase();
		},
		ai: { effect: { player(card, player, target) {
			let bool = false;
			const history = player.getHistory("useCard"), map = {};
			if (history.length) {
				for (const evt of history) if (get.type2(evt.card) == "trick") {
					if (!map[evt.card.name]) map[evt.card.name] = true;
					else {
						bool = true;
						break;
					}
				}
				if (bool && get.type(card) == "trick" && player == _status.currentPhase) {
					if (!player.needsToDiscard() || card.name == "dz_mantianguohai") return "zeroplayertarget";
				}
			}
		} } },
		subSkill: { mark: {
			charlotte: true,
			init(player, skill) {
				const history = player.getHistory("useCard"), map = {};
				if (!history.length) return;
				let num = 0;
				for (const i of history) if (get.type2(i.card) == "trick") {
					if (!map[i.card.name]) {
						if (num == 0) num = 1;
						map[i.card.name] = true;
					} else num = 2;
				}
				if (num > 0) player.addTip(skill, `${get.translation(skill)} ${num}`, "phaseAfter");
			},
			onremove(player, skill) {
				player.removeTip(skill);
			},
			silent: true,
			popup: false,
			firstDo: true,
			trigger: { player: "useCard" },
			filter(event, player) {
				return get.type2(event.card) == "trick";
			},
			async content(event, trigger, player) {
				const history = player.getHistory("useCard"), map = {};
				let num = 0;
				for (const i of history) if (get.type2(i.card) == "trick") {
					if (!map[i.card.name]) {
						map[i.card.name] = true;
						if (num == 0) num = 1;
					} else num = 2;
				}
				player.addTip(event.name, `${get.translation(event.name)} ${num}`, "phaseAfter");
			}
		} }
	},
	gx_lingbaoxianhu: {
		trigger: {
			source: "damageSource",
			global: "dieAfter"
		},
		forced: true,
		equipSkill: true,
		filter(event, player) {
			if (event.name == "damage") return event.num > 1;
			return true;
		},
		async content(event, trigger, player) {
			player.gainMaxHp();
			player.recover();
		}
	},
	gx_taijifuchen: {
		trigger: { player: "useCardToPlayered" },
		forced: true,
		equipSkill: true,
		filter(event, player) {
			return event.card?.name == "sha";
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const { card, target } = trigger;
			const suit = get.suit(card);
			const num = target.countCards("h", "shan");
			const next = target.chooseToDiscard(`弃置一张牌，或不能响应${get.translation(card)}`, "he").set("ai", (card) => {
				const { num, suit } = get.event();
				if (num == 0) return 0;
				if (card.name == "shan") return num > 1 ? 2 : 0;
				return (get.suit(card) != suit ? 9 : 6) - get.value(card);
			}).set("num", num);
			if (lib.suit.includes(suit)) {
				next.set("prompt2", `若弃置的是${get.translation(suit)}牌，则改为${get.translation(player)}获得之`);
				next.set("suit", suit);
			}
			const result = await next.forResult();
			if (result?.bool && result?.cards?.length) {
				const [cardx] = result.cards;
				if (get.suit(cardx, target) == get.suit(card, false) && get.position(cardx) == "d") await player.gain(cardx, "gain2");
			} else trigger.directHit.add(target);
		}
	},
	gx_chongyingshenfu: {
		trigger: { player: "damageEnd" },
		forced: true,
		equipSkill: true,
		filter(event, player) {
			if (!event.card?.name || player.getStorage("gx_chongyingshenfu_effect").includes(event.card.name)) return false;
			if (player.hasSkillTag("unequip2")) return false;
			if (event.source?.hasSkillTag("unequip", false, {
				name: event.card.name,
				target: player,
				card: event.card
			})) return false;
			return true;
		},
		async content(event, trigger, player) {
			player.markAuto("gx_chongyingshenfu_effect", [trigger.card.name]);
		},
		group: "gx_chongyingshenfu_effect",
		subSkill: { effect: {
			trigger: { player: "damageBegin4" },
			forced: true,
			equipSkill: true,
			filter(event, player) {
				if (!event.card?.name || !player.getStorage("gx_chongyingshenfu_effect").includes(event.card.name)) return false;
				if (player.hasSkillTag("unequip2")) return false;
				if (event.source?.hasSkillTag("unequip", false, {
					name: event.card.name,
					target: player,
					card: event.card
				})) return false;
				return true;
			},
			async content(event, trigger, player) {
				trigger.num--;
			},
			ai: { effect: { target(card, player, target) {
				if (typeof card == "object" && target.getStorage("gx_chongyingshenfu_effect").includes(card.name) && !target.hasSkillTag("unequip2") && (get.itemtype(player) !== "player" || !player.hasSkillTag("jueqing", false, target) && !player.hasSkillTag("unequip", false, {
					name: card.name,
					target,
					card
				}))) {
					if (player?.hasSkillTag("damageBonus", true, {
						target,
						card
					})) return .5;
					return "zeroplayertarget";
				}
			} } },
			onremove: true,
			intro: { content: "受到$造成的伤害-1" }
		} }
	},
	twdanfa: {
		audio: 2,
		intro: {
			content: "expansion",
			markcount: "expansion"
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) player.loseToDiscardpile(cards);
		},
		check: () => true,
		trigger: { player: ["useCardAfter", "respondAfter"] },
		filter(event, player) {
			return event.cards?.some((card) => get.owner(card) == player || !get.owner(card)) && !player.getExpansions("twdanfa").some((card) => get.suit(card) == get.suit(event.card));
		},
		async content(event, trigger, player) {
			await player.addToExpansion(trigger.cards.filter((card) => get.owner(card) == player || !get.owner(card)), "gain2").set("gaintag", [event.name]);
		}
	},
	twlingbao: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.getExpansions("twdanfa").map((card) => get.suit(card)).unique().length > 1;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("灵宝", player.getExpansions("twdanfa"));
			},
			filter(button) {
				const buttons = ui.selected.buttons;
				if (!buttons.length) return true;
				return get.suit(buttons[0].link) != get.suit(button.link);
			},
			complexSelect: true,
			check(button) {
				const card = button.link;
				if (!get.player().getHistory("lose", (evt) => {
					return evt.getParent().name == "discard" && evt.getParent(2).skill == "twlingbao_backup";
				}).map((evt) => evt.cards.map((card) => get.suit(card))).flat().includes(get.suit(card))) return 2;
				return 1;
			},
			select: 2,
			backup(links, player) {
				return {
					audio: "twlingbao",
					cards: links,
					filterCard(card) {
						return get.info("twlingbao_backup").cards.includes(card);
					},
					selectCard: -1,
					position: "x",
					async content(event, trigger, player) {
						const colors = get.info("twlingbao_backup").cards.map((card) => get.color(card)).unique();
						await player.draw(2);
						if (colors.length == 1 && colors[0] == "red") {
							const result = await player.chooseTarget(`灵宝：令一名角色从牌堆中获得两张基本牌`, true).set("ai", (target) => get.effect(target, { name: "wuzhong" }, get.player(), get.player())).forResult();
							if (result?.targets?.length) {
								const target = result.targets[0];
								player.line(target);
								const gain = [];
								while (gain.length < 2) {
									const card = get.cardPile((cardx) => get.type(cardx) == "basic" && !gain.includes(cardx));
									if (card) gain.push(card);
									else break;
								}
								if (gain.length) await target.gain(gain, "gain2");
							}
						}
						if (colors.length == 1 && colors[0] == "black" && game.hasPlayer((target) => target.countDiscardableCards(player, "hej"))) {
							const result = await player.chooseTarget(`灵宝：你弃置一名角色至多两个不同区域的共计至多两张牌`, true, (card, player, target) => {
								return target.countDiscardableCards(player, "hej");
							}).set("ai", (target) => get.effect(target, { name: "guohe_copy" }, get.player(), get.player())).forResult();
							if (result?.targets?.length) {
								const target = result.targets[0];
								player.line(target);
								await player.discardPlayerCard(target, "hej", [1, 2], true);
							}
						}
						if (colors.length > 1) {
							const canDiscard = game.hasPlayer((target) => target.countDiscardableCards(target, "hej"));
							const result = await player.chooseTarget(`灵宝：你令一名角色摸两张牌` + (canDiscard ? `，另一名角色弃置一张牌` : ``), true, (card, player, target) => {
								if (!ui.selected.targets.length) return true;
								return target.countDiscardableCards(target, "hej");
							}).set("selectTarget", canDiscard ? 2 : 1).set("ai", (target) => {
								const player = get.player();
								if (!ui.selected.targets.length) return get.effect(target, { name: "wuzhong" }, player, player);
								return get.effect(target, { name: "guohe_copy" }, player, player);
							}).set("complexTarget", true).set("complexSelect", true).set("targetprompt", ["摸牌", "弃牌"]).forResult();
							if (result?.targets?.length) {
								const draw = result.targets[0], discard = result.targets[1];
								player.line(result.targets);
								await draw.draw(2);
								if (discard) await discard.chooseToDiscard("he", true);
							}
						}
						const suits = player.getHistory("lose", (evt) => {
							return evt.getParent().name == "discard" && evt.getParent(2).skill == "twlingbao_backup";
						}).map((evt) => evt.cards.map((card) => get.suit(card))).flat();
						if (suits.length != suits.unique().length) player.tempBanSkill("twlingbao");
					}
				};
			}
		},
		ai: {
			order: 7,
			result: { player: 1 }
		},
		subSkill: { backup: {} }
	},
	twsidao: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: ["enterGame", "phaseZhunbei"]
		},
		filter(event, player) {
			if (event.name == "phaseZhunbei") {
				const card = player.storage.twsidao;
				return card?.isInPile() && player.hasUseTarget(card);
			}
			return (event.name != "phase" || game.phaseNumber == 0) && !player.storage.twsidao;
		},
		async cost(event, trigger, player) {
			if (trigger.name == "phaseZhunbei") event.result = { bool: true };
			else {
				const result = await player.chooseButton(["请选择你的初始法宝", [[
					"gx_lingbaoxianhu",
					"gx_taijifuchen",
					"gx_chongyingshenfu"
				], "vcard"]], true).set("ai", (button) => {
					return button.link[2] == "gx_chongyingshenfu" ? 2 : 1;
				}).forResult();
				event.result = {
					bool: result?.bool,
					cost_data: result?.links
				};
			}
		},
		async content(event, trigger, player) {
			if (trigger.name == "phaseZhunbei") await player.chooseUseTarget(player.storage.twsidao, "nopopup", true);
			else {
				const name = event.cost_data[0][2];
				const card = game.createCard2(name, "heart", 1);
				game.broadcastAll((name) => lib.inpile.add(name), name);
				player.storage.twsidao = card;
				await player.chooseUseTarget(card, "nopopup", true);
			}
		}
	},
	twrangyi: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCards("h");
		},
		filterTarget: lib.filter.notMe,
		delay: 0,
		async content(event, trigger, player) {
			const target = event.targets[0];
			const cards = player.getCards("h");
			const giveEvent = player.give(cards, target);
			giveEvent.gaintag.add("twrangyi");
			target.addTempSkill("twrangyi2");
			await giveEvent;
			const result = await target.chooseToUse({
				prompt: `请使用得到的一张牌，或者受到来自${get.translation(player)}的1点伤害`,
				filterCard(card, player) {
					if (get.itemtype(card) !== "card" || !card.hasGaintag("twrangyi")) return false;
					return lib.filter.filterCard(card, player, event);
				},
				cards
			}).forResult();
			target.removeSkill("twrangyi2");
			if (!result.bool) await target.damage({ nocard: true });
		},
		ai: {
			order: 1,
			result: { target(player, target) {
				const hs = player.getCards("h");
				for (const hi of hs) if (hi.name === "tao" || target.hasValueTarget(hi, null, true)) return 1;
				return get.damageEffect(target, player, target);
			} }
		}
	},
	twrangyi2: {
		trigger: { player: "useCard" },
		forced: true,
		popup: false,
		charlotte: true,
		sourceSkill: "twrangyi",
		filter(event, player) {
			const evt = event.getParent(2);
			return evt.name === "twrangyi" && evt.player.isIn() && player.hasCards("h", (card) => card.hasGaintag("twrangyi"));
		},
		async content(event, trigger, player) {
			const cards = player.getCards("h", (card) => card.hasGaintag("twrangyi"));
			await game.delayx();
			await player.give(cards, trigger.getParent(2).player);
		},
		onremove(player) {
			player.removeGaintag("twrangyi");
		}
	},
	twbaimei: {
		trigger: { player: "damageBegin4" },
		forced: true,
		filter(event, player) {
			if (player.countCards("h")) return false;
			if (event.hasNature()) return true;
			return get.type(event.card, "trick") == "trick";
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: { effect: { target(card, player, target, current) {
			if (target.countCards("h")) return;
			if (get.tag(card, "natureDamage")) return "zeroplayertarget";
			if (get.type(card) == "trick" && get.tag(card, "damage")) return "zeroplayertarget";
		} } }
	},
	twhuzhu: {
		enable: "phaseUse",
		usable: 1,
		filter(e, player) {
			return player.hasCards("e");
		},
		filterTarget(card, player, target) {
			return target !== player && target.hasCards("h");
		},
		async content(event, trigger, player) {
			const { target } = event;
			const cardResult = await target.chooseCard({
				prompt: `交给${get.translation(player)}一张手牌`,
				position: "h",
				forced: true
			}).forResult();
			await target.give(cardResult.cards, player);
			if (player.hasGainableCards(player, "e")) await target.gainPlayerCard({
				target: player,
				position: "e",
				forced: true
			});
			if (target.isDamaged() && target.hp <= player.hp) {
				if ((await player.chooseBool({
					prompt: `是否令${get.translation(target)}回复1点体力？`,
					ai: () => get.recoverEffect(target, player, player)
				}).forResult()).bool) await target.recover();
			}
		},
		ai: {
			order: 8,
			result: { target(player, target) {
				const eff = target.isDamaged() && target.hp <= player.hp ? get.recoverEffect(target, player, target) : 0;
				if (eff <= 0 && !player.hasGainableCards(target, "e")) return -1;
				return eff;
			} }
		}
	},
	twliancai: {
		trigger: { player: ["turnOverEnd", "phaseJieshuBegin"] },
		filter(card, player, target) {
			return target === "phaseJieshuBegin" || player.countCards("h") < player.hp;
		},
		filterTarget(card, player, target) {
			return target !== player && target.hasGainableCards(player, "e");
		},
		check(card, player) {
			if (card.name === "turnOver") return true;
			if (player.isTurnedOver()) return true;
			if (player.hp - player.countCards("h") > 1) return true;
			return game.hasPlayer((current) => lib.skill.twliancai.filterTarget(null, player, current) && lib.skill.twliancai.filterAI(current));
		},
		filterAI(target) {
			const player = _status.event.player;
			const att = get.attitude(player, target);
			if (target.isDamaged() && target.hasCards("e", "baiyin") && att > 0) return 2 * att;
			return -att;
		},
		prompt2(card, player, target) {
			return card.name === "phaseJieshu" ? "将武将牌翻面，然后获得一名其他角色装备区内的一张牌" : "将手牌摸至与体力值相同";
		},
		async content(event, trigger, player) {
			if (event.triggername !== "phaseJieshuBegin") {
				await player.draw(player.hp - player.countCards("h"));
				return;
			}
			await player.turnOver();
			const result = await player.chooseTarget({
				prompt: "获得一名角色装备区内的一张牌",
				filterTarget: lib.skill.twliancai.filterTarget,
				ai: lib.skill.twliancai.filterAI
			}).forResult();
			if (!result.bool) return;
			player.line(result.targets, "thunder");
			await player.gainPlayerCard({
				target: result.targets[0],
				position: "e",
				forced: true
			});
		}
	},
	twqijia: {
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("e", (card) => {
				return !player.getStorage("twqijia_alka").includes(get.subtype(card));
			});
		},
		filterTarget(card, player, target) {
			return target !== player && player.canUse({ name: "sha" }, target);
		},
		position: "e",
		filterCard(card, player) {
			return !player.getStorage("twqijia_alka").includes(get.subtype(card));
		},
		async content(event, trigger, player) {
			const { cards, target } = event;
			player.addTempSkill("twqijia_alka");
			player.storage.twqijia_alka.push(get.subtype(cards[0]));
			await player.useCard({
				card: { name: "sha" },
				targets: [target],
				addCount: false
			});
		},
		subSkill: { alka: {
			charlotte: true,
			onremove(player) {
				delete player.storage.twqijia_alka;
				delete player.storage.twzhuchen;
				player.unmarkSkill("twzhuchen");
			},
			init(player, skill) {
				if (!player.storage[skill]) player.storage[skill] = [];
				if (!player.storage.twzhuchen) player.storage.twzhuchen = [];
			},
			mod: { globalFrom(from, to, distance) {
				if (from.storage.twzhuchen && from.storage.twzhuchen.includes(to)) return -1e400;
			} }
		} },
		check(card) {
			return 7 - get.value(card);
		},
		ai: {
			order() {
				return get.order({ name: "sha" }) - .2;
			},
			result: { target(player, target) {
				return get.effect(target, { name: "sha" }, player, player);
			} }
		}
	},
	twzhuchen: {
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("h", lib.skill.twzhuchen.filterCard) > 0;
		},
		filterCard(card, player) {
			var name = get.name(card, player);
			return name == "tao" || name == "jiu";
		},
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const { target } = event;
			player.addTempSkill("twqijia_alka");
			player.storage.twzhuchen.add(target);
			player.markSkill("twzhuchen");
		},
		intro: { content(content, player) {
			return "至" + get.translation(content) + "的距离视为1";
		} }
	},
	twxiaolian: {
		trigger: { global: "useCardToTarget" },
		logTarget: "target",
		filter(event, player) {
			return event.card && event.card.name === "sha" && event.player !== player && event.targets.length === 1 && event.targets[0] !== player;
		},
		check(event, player) {
			return get.effect(event.targets[0], event.card, event.player, player) <= get.effect(player, event.card, event.player, player);
		},
		async content(event, trigger, player) {
			trigger.getParent().twxiaolian = trigger.targets[0];
			trigger.targets.length = 0;
			trigger.getParent().triggeredTargets2.length = 0;
			trigger.targets.push(player);
		},
		group: "twxiaolian_damage",
		subSkill: {
			distance: {
				sub: true,
				charlotte: true,
				init(player, skill) {
					if (!player.storage[skill]) player.storage[skill] = [];
				},
				mark: true,
				marktext: "马",
				intro: {
					content: "cards",
					onunmark: "throw"
				},
				mod: { globalTo(from, to, distance) {
					if (from !== to && to.storage.twxiaolian_distance) return distance + to.storage.twxiaolian_distance.length;
				} }
			},
			damage: {
				sub: true,
				trigger: { player: "damageEnd" },
				filter(event, player) {
					return event.getParent(2).twxiaolian !== void 0;
				},
				async cost(event, trigger, player) {
					const target = trigger.getParent(2).twxiaolian;
					event.result = {
						...await player.chooseCard({
							prompt: `是否将一张牌当做【马】置于${get.translation(target)}的武将牌旁？`,
							position: "he",
							ai: (card) => {
								if (get.attitude(_status.event.player, _status.event.getParent("twxiaolian_damage").target) > 2) return 7 - get.value(card);
								return 0;
							}
						}).forResult(),
						targets: [target]
					};
				},
				async content(event, trigger, player) {
					const target = trigger.getParent(2).twxiaolian;
					const lose = player.lose({
						cards: event.cards,
						position: ui.special,
						toStorage: true
					});
					target.addSkill("twxiaolian_distance");
					target.storage.twxiaolian_distance.addArray(event.cards);
					target.markSkill("twxiaolian_distance");
					await lose;
				}
			}
		}
	},
	twtijin: {
		trigger: { global: "useCardToPlayer" },
		filter(event, player) {
			return event.card?.name === "sha" && event.player !== player && event.target !== player && event.targets.length === 1 && player.inRange(event.player);
		},
		logTarget: "target",
		check(event, player) {
			return get.effect(event.targets[0], event.card, event.player, player) <= get.effect(player, event.card, event.player, player);
		},
		async content(event, trigger, player) {
			trigger.targets.length = 0;
			trigger.getParent().triggeredTargets1.length = 0;
			trigger.targets.push(player);
			const next = game.createEvent("twtijin_discard", null, trigger.getParent(2));
			next.player = player;
			next.target = trigger.player;
			next.setContent(async (event, trigger, player) => {
				const { target } = event;
				if (target.isDead() || !target.hasCards("he")) return;
				player.line(target, "green");
				await player.discardPlayerCard({
					target,
					forced: true,
					position: "he"
				});
			});
		}
	},
	twyanqin: {
		trigger: { player: "phaseBegin" },
		async cost(event, trigger, player) {
			const list = [];
			if (player.group !== "wei") list.push("wei2");
			if (player.group !== "shu") list.push("shu2");
			list.push("cancel2");
			const result = await player.chooseControl({
				controls: list,
				ai: () => list.randomGet(),
				prompt: get.prompt2(event.skill)
			}).forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: result.control
			};
		},
		async content(event, trigger, player) {
			const group = event.cost_data.slice(0, 3);
			player.changeGroup(group);
		},
		ai: { combo: "twbaobian" }
	},
	twbaobian: {
		trigger: { source: "damageBegin2" },
		filter(event, player) {
			var card = event.card;
			if (!card || card.name != "sha" && card.name != "juedou") return false;
			return event.player.group == player.group || event.player.countCards("h") > event.player.hp;
		},
		check(event, player) {
			var att = get.attitude(player, event.player);
			if (event.player.group == player.group) return att > 0;
			return att < 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			if (target.group === player.group) {
				trigger.cancel();
				const num = target.maxHp - target.countCards("h");
				if (num) target.draw(num);
			} else player.discardPlayerCard({
				target,
				position: "h",
				forced: true,
				selectButton: target.countCards("h") - target.hp,
				allowChooseAll: true
			});
		}
	},
	chijie: {
		audio: true,
		getGroups(player) {
			return lib.group.filter((group) => {
				return group != player.group && game.hasPlayer((current) => current.group == group);
			});
		},
		trigger: {
			global: "phaseBefore",
			player: "enterGame"
		},
		filter(event, player) {
			return (event.name != "phase" || game.phaseNumber == 0) && get.info("chijie").getGroups(player).length;
		},
		async cost(event, trigger, player) {
			const list = get.info("chijie").getGroups(player);
			const { control } = await player.chooseControl(list, "cancel2").set("prompt", get.prompt(event.name.slice(0, -5))).set("prompt2", "将自己的势力变更为场上存在的一个势力").set("ai", () => {
				return get.event().controls.randomGet();
			}).forResult();
			event.result = {
				bool: control != "cancel2",
				cost_data: control
			};
		},
		async content(event, trigger, player) {
			await player.changeGroup(event.cost_data);
		},
		ai: { combo: "waishi" }
	},
	waishi: {
		audio: 2,
		enable: "phaseUse",
		usable(skill, player) {
			return 1 + player.countMark("waishi_add");
		},
		filter(event, player) {
			return player.countCards("he") > 0 && game.hasPlayer((target) => target != player && target.countCards("h") > 0);
		},
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") >= ui.selected.cards.length;
		},
		filterCard: true,
		position: "he",
		check(card) {
			if (!game.hasPlayer((current) => current != get.player() && current.countCards("h") > ui.selected.cards.length)) return 0;
			return 6 - get.value(card);
		},
		selectCard() {
			if (!ui.selected.targets.length) return [1, game.countGroup()];
			return [1, Math.min(ui.selected.targets[0].countCards("h"), game.countGroup())];
		},
		discard: false,
		lose: false,
		delay: 0,
		async content(event, trigger, player) {
			const { cards, target } = event;
			const { links } = await player.choosePlayerCard(target, true, "h", cards.length).forResult();
			if (!links || !links.length) return;
			await player.swapHandcards(target, cards, links);
			await game.delayex();
			if (target.countCards("h") > player.countCards("h") || player.group == target.group) await player.draw();
		},
		ai: {
			order: 7,
			result: { player(player, target) {
				if (player.countCards("h") < target.countCards("h") || player.group == target.group) return 1;
				return .1;
			} }
		},
		subSkill: { add: {
			charlotte: true,
			onremove: true,
			intro: { content: "〖外使〗的发动次数+#" }
		} }
	},
	renshe: {
		audio: 2,
		trigger: { player: "damageEnd" },
		async cost(event, trigger, player) {
			const choices = [];
			const choiceList = [
				"将势力变更为场上现存的一个其他势力",
				"令〖外使〗的发动次数+1直到下个出牌阶段结束",
				"与另一名其他角色各摸一张牌"
			];
			if (get.info("chijie").getGroups(player).length) choices.push("选项一");
			else choiceList[0] = "<span style=\"opacity:0.5\">" + choiceList[0] + "</span>";
			choices.push("选项二");
			if (game.hasPlayer((current) => player != current)) choices.push("选项三");
			else choiceList[2] = "<span style=\"opacity:0.5\">" + choiceList[2] + "</span>";
			const { control } = await player.chooseControl(choices, "cancel2").set("prompt", get.prompt(event.name.slice(0, -5))).set("choiceList", choiceList).set("ai", () => {
				if (game.hasPlayer((current) => {
					if (player == current) return false;
					return get.attitude(player, current) > 0 || current.hasSkillTag("nogain");
				})) return "选项三";
				return "选项二";
			}).forResult();
			event.result = {
				bool: control != "cancel2",
				cost_data: control
			};
		},
		async content(event, trigger, player) {
			const { cost_data: control } = event;
			if (control == "选项一") {
				const list = get.info("chijie").getGroups(player);
				if (!list.length) return;
				const result = await player.chooseControl(list).set("prompt", get.prompt(event.name)).set("prompt2", "将自己的势力变更为场上存在的一个势力").set("ai", () => {
					return get.event().controls.randomGet();
				}).forResult();
				await player.changeGroup(result.control);
			} else if (control == "选项二") {
				player.addTempSkill("waishi_add", { player: "phaseUseAfter" });
				player.addMark("waishi_add", 1, false);
			} else {
				if (!game.hasPlayer((current) => player != current)) return;
				const result = await player.chooseTarget("请选择一名角色，与其各摸一张牌", lib.filter.notMe, true).set("ai", (target) => {
					const player = get.player();
					if (target.hasSkillTag("nogain")) return .1;
					return get.effect(target, { name: "draw" }, player, player);
				}).forResult();
				if (result.bool) {
					const target = result.targets[0];
					player.line(target, "green");
					await game.asyncDraw([player, target].sortBySeat());
				}
			}
		}
	},
	cangjia: {
		audio: "youtan",
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter"
		},
		filter(event, player, name) {
			const evt = event.getParent("phaseUse", true);
			if (evt && evt.player == player) return false;
			const cards = event.getg(player);
			return cards?.length && cards.some((card) => !player.getStorage("cangjia").includes(get.suit(card)));
		},
		intro: { content: "已记录花色：$" },
		forced: true,
		onremove(player, skill) {
			player.removeTip(skill);
			player.setStorage(skill, []);
		},
		async content(event, trigger, player) {
			const suits = trigger.getg(player).map((card) => get.suit(card)).removeArray(player.getStorage(event.name));
			if (suits?.length) {
				player.markAuto(event.name, suits);
				player.addTip(event.name, `藏铗${player.getStorage(event.name).sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a)).map((i) => get.translation(i)).join("")}`);
			}
		},
		group: "cangjia_defend",
		subSkill: { defend: {
			forced: true,
			trigger: { target: "useCardToTargeted" },
			filter(event, player) {
				if (!event.player || event.player === player) return false;
				return !player.getStorage("cangjia").includes(get.suit(event.card));
			},
			async content(event, trigger, player) {
				const source = trigger.player;
				if (!source?.isIn() || !source.hasDiscardableCards(source, "he")) {
					trigger.getParent()?.excluded.add(player);
					return;
				}
				const result = await source.chooseToDiscard({
					prompt: `藏铗：弃置一张牌，否则${get.translation(trigger.card)}对${get.translation(player)}无效`,
					position: "he",
					ai(card) {
						return 10 - get.value(card);
					}
				}).forResult();
				if (!result?.bool || !result.cards?.length) trigger.getParent()?.excluded.add(player);
			}
		} }
	},
	duohui: {
		audio: "ciren",
		global: "duohui_global",
		subSkill: { global: {
			trigger: { player: "phaseZhunbeiBegin" },
			filter(event, player) {
				if (!player.countCards("he")) return false;
				return game.hasPlayer((current) => {
					return current != player && current.hasSkill("duohui");
				});
			},
			async cost(event, trigger, player) {
				const targets = game.filterPlayer((current) => current != player && current.hasSkill("duohui"));
				event.result = await player.chooseCardTarget({
					prompt: get.prompt("duohui"),
					prompt2: `将一张牌交给${get.translation(targets)}${targets.length > 1 ? "中的一人" : ""}，令其交给你另一张同花色牌，或你摸一张牌`,
					position: "he",
					filterCard: true,
					filterTarget(card, player, target) {
						return get.event().targetx.includes(target);
					},
					targetx: targets,
					ai1(card) {
						return 6 - get.value(card);
					},
					ai2(target) {
						const player = get.player();
						return get.attitude(player, target);
					}
				}).forResult();
				event.result.skill_popup = false;
			},
			async content(event, trigger, player) {
				const { cards, targets: [target] } = event, suit = get.suit(cards[0]);
				await target.logSkill("duohui", player);
				await player.give(cards, target);
				if (!(await target.chooseToGive(player, `堕洄：交给${get.translation(player)}另一张${get.translation(suit)}牌，否则其摸一张牌`, "he").set("filterCard", (card) => {
					const { player, preCards, suit } = get.event();
					return !preCards.includes(card) && get.suit(card) == suit;
				}).set("ai", (card) => {
					const { player, att } = get.event(), value = get.value(card);
					if (value <= 0 && att <= 0) return 10;
					if (value > 15 && att > 0) return 10;
					return 0;
				}).set("att", get.attitude(target, player)).set("preCards", cards).set("suit", suit).forResult())?.bool) await player.draw();
			}
		} }
	},
	yueyuan: {
		audio: "zhancai",
		enable: "phaseUse",
		usable: 4,
		filter(event, player) {
			return player.getStorage("cangjia").length;
		},
		prompt() {
			const num = get.player().getStorage("cangjia").length;
			return `摸${get.cnNumber(num)}张牌，然后移去一个记录的花色`;
		},
		manualConfirm: true,
		async content(event, trigger, player) {
			const skill = "cangjia";
			await player.draw(player.getStorage(skill).length);
			const list = player.getStorage(skill);
			if (!list?.length) return;
			const result = await player.chooseButton(["跃渊：移去一个花色", [list.map((suit) => [
				"",
				"",
				`lukai_${suit}`
			]), "vcard"]], true).set("ai", (button) => {
				const player = get.player(), suit = button.link[2].slice(6);
				const num = player.countCards("hs", (card) => {
					return get.suit(card) == suit && player.hasValueTarget(card);
				});
				if (num > 0) return 1 / num;
				return 2;
			}).forResult();
			if (result?.bool && result.links?.length) {
				player.unmarkAuto(skill, result.links.map((i) => i[2].slice(6)));
				player.addTip(skill, `藏铗${player.getStorage(skill).map((i) => get.translation(i)).join("")}`);
			}
		},
		ai: {
			order: 9,
			combo: "cangjia",
			result: { player(player) {
				return player.getStorage("cangjia").filter((suit) => {
					return player.countCards("hs", (card) => {
						return get.suit(card) == suit && player.hasValueTarget(card);
					}) === 0;
				}).length;
			} }
		}
	},
	zhengfu: {
		trigger: { player: "useCardToPlayered" },
		check(event, player) {
			return get.attitude(player, event.target) < 0;
		},
		filter(event, player) {
			return event.card.name == "sha";
		},
		logTarget: "target",
		async cost(event, trigger, player) {
			const list = [
				"basic",
				"trick",
				"equip"
			].map((type) => [
				"",
				"",
				`caoying_${type}`
			]);
			const result = await player.chooseButton([get.prompt2(event.skill, trigger.target), [list, "vcard"]]).set("ai", (button) => {
				const type = button.link[2].slice(8), { player, target } = get.event();
				if (get.attitude(player, target) > 0) return 0;
				if (target.hasKnownCards(player, (card) => get.type2(card) == type)) return Math.random();
				return [
					"basic",
					"equip",
					"trick"
				].indexOf(type) + Math.random();
			}).set("target", trigger.target).set("forceAuto", true).forResult();
			if (result.bool) event.result = {
				bool: true,
				targets: [trigger.target],
				cost_data: result.links[0][2].slice(8)
			};
		},
		async content(event, trigger, player) {
			const { targets: [target], cost_data: type } = event;
			const result = await target.chooseCard("he", `交给${get.translation(player)}一张${get.translation(type)}牌，否则此【杀】不可被闪避`, (card) => {
				return get.type2(card) == get.event().type;
			}).set("ai", (card) => {
				const num = get.event().num;
				if (num == 0) return 0;
				if (card.name == "shan") return num > 1 ? 2 : 0;
				return 8 - get.value(card);
			}).set("num", target.countCards("h", "shan")).set("type", type).forResult();
			if (result.bool) await target.give(result.cards, player);
			else {
				trigger.getParent().directHit.add(target);
				await game.delayx();
			}
		}
	},
	twmiehai: {
		audio: "sxrmmiehai",
		enable: "chooseToUse",
		filterCard: true,
		selectCard: 2,
		position: "hes",
		usable: 3,
		viewAs: {
			name: "sha",
			nature: "stab",
			storage: { twmiehai: true }
		},
		complexCard: true,
		filter(event, player) {
			return player.countCards("hes") >= 2;
		},
		prompt: "将两张牌当刺【杀】使用",
		async precontent(event, trigger, player) {
			event.getParent().addCount = false;
			player.when("useCardAfter").filter((evt) => evt.getParent() === event.getParent()).step(async (event2, trigger2, player2) => {
				const targets = game.filterPlayer((current) => {
					return current.getHistory("lose", (evt) => {
						const cards2 = evt.cards2;
						if (!evt.getParent((evt2) => evt2 === trigger2, true, true) || !cards2.some((card) => get.suit(card) === "spade")) return false;
						return evt.visible;
					}).length;
				});
				if (!targets?.length) return;
				for (const target of targets) await target.recover();
				const drawTargets = await player2.chooseTarget({
					selectTarget: [1, targets.length],
					prompt: "【灭害】选择令任意名角色摸两张牌",
					filterTarget(card, player, target) {
						return get.event().targets.includes(target);
					},
					multitarget: true
				}).set("targets", targets).forResult();
				if (drawTargets?.bool && drawTargets.targets?.length) await game.asyncDraw(drawTargets.targets, 2);
			});
		},
		check(card) {
			const player = get.player();
			const val = get.value(card);
			if (get.suit(card) === "spade") return 5 - val;
			return Math.max(5, 8 - .7 * player.getHp()) - val;
		},
		ai: { order(item, player) {
			return get.order({ name: "sha" }) + .1;
		} },
		locked: false,
		mod: {
			targetInRange(card) {
				if (card?.storage?.twmiehai) return true;
			},
			cardUsable(card, player, num) {
				if (card?.storage?.twmiehai) return 1e400;
			}
		}
	},
	twchengbian: {
		audio: "sxrmchengbian",
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		filter(event, player) {
			return game.hasPlayer((current) => player.canCompare(current, true));
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget(get.prompt2(event.skill), (card, player2, target) => {
				return player2.canCompare(target, true);
			}).set("ai", (target) => {
				const player2 = get.player();
				return get.effect(target, { name: "juedou" }, player2, player2);
			}).forResult();
		},
		async content(event, trigger, player) {
			await player.draw(1);
			const target = event.targets[0];
			if (!player.canCompare(target)) return;
			const next = player.chooseToCompare(target).set("isDelay", true);
			await next;
			await game.delay();
			const card = new lib.element.VCard({
				name: "juedou",
				isCard: true
			});
			if (player.canUse(card, target)) {
				const next2 = player.useCard(card, target);
				player.when({ player: "useCardAfter" }).filter((evt) => evt === next2).step(async (event2, trigger2, player2) => {
					player2.removeSkill("twchengbian_sha");
					target.removeSkill("twchengbian_sha");
					const result = await game.createEvent("chooseToCompare", false).set("player", player2).set("parentEvent", next).setContent("chooseToCompareEffect").forResult();
					if (result?.winner) await result.winner.drawTo(result.winner.maxHp);
				});
				player.storage.twchengbian_sha_max = Math.floor(player.countCards("h") / 2);
				player.storage.twchengbian_sha_used = 0;
				target.storage.twchengbian_sha_max = Math.floor(target.countCards("h") / 2);
				target.storage.twchengbian_sha_used = 0;
				player.addTempSkill("twchengbian_sha");
				target.addTempSkill("twchengbian_sha");
				await next2;
				player.removeSkill("twchengbian_sha");
				target.removeSkill("twchengbian_sha");
			}
		},
		group: "twchengbian_compare",
		subSkill: {
			compare: {
				audio: "twchengbian",
				trigger: {
					player: "compare",
					target: "compare"
				},
				filter(event, player) {
					return !event.iwhile;
				},
				forced: true,
				async content(event, trigger, player) {
					const bonus = Math.min(game.roundNumber || 0, 4);
					if (bonus > 0) {
						if (trigger.player === player) trigger.num1 = Math.min(13, trigger.num1 + bonus);
						else trigger.num2 = Math.min(13, trigger.num2 + bonus);
						game.log(player, "的拼点牌点数+", "#g", bonus);
					}
				}
			},
			sha: {
				audio: "twchengbian",
				enable: "chooseToRespond",
				filterCard: true,
				selectCard: 1,
				position: "h",
				viewAs: { name: "sha" },
				viewAsFilter(player) {
					const max = player.storage.twchengbian_sha_max || 0;
					const used = player.storage.twchengbian_sha_used || 0;
					return player.hasCards("h") && used < max;
				},
				prompt: "将一张手牌当【杀】打出",
				async precontent(event, trigger, player) {
					player.storage.twchengbian_sha_used = (player.storage.twchengbian_sha_used || 0) + 1;
				},
				check(card) {
					return 1 / Math.max(.1, get.value(card));
				},
				ai: {
					skillTagFilter(player) {
						const max = player.storage.twchengbian_sha_max || 0;
						return (player.storage.twchengbian_sha_used || 0) < max && player.hasCards("h");
					},
					respondSha: true
				}
			}
		}
	},
	twkuxin: {
		audio: "sxrmkuxin",
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return game.hasPlayer((current) => current !== player && current.countCards("h") > 0);
		},
		check(event, player) {
			if (player.isTurnedOver()) return true;
			if (game.countPlayer((current) => {
				if (current === player) return 0;
				if (get.attitude(player, current) > 0) return current.countCards("h") >= 4;
				return current.countCards("h");
			}) < 4 / (1 + player.getHp())) return false;
			return true;
		},
		logTarget(event, player) {
			return game.filterPlayer((current) => current !== player).sortBySeat(_status.currentPhase);
		},
		async content(event, trigger, player) {
			const { targets } = event;
			const list = [];
			for (const target of targets) {
				if (!target.countCards("h")) continue;
				const result2 = await target.chooseCard("枯心：展示任意张手牌", "h", [1, 1e400], true, "allowChooseAll").set("targetx", player).set("ai", (card) => {
					const { player: player2, targetx } = get.event();
					const att = get.attitude(player2, targetx);
					const val = get.value(card);
					if (get.suit(card, false) === "heart") return att * 10086 - val;
					if (att < 0) return -val;
					if (att > 0) return get.value(card, targetx) - val;
					return val;
				}).forResult();
				if (!result2?.cards?.length) continue;
				list.push([result2.cards, target]);
				await target.showCards(result2.cards);
				await game.delay();
			}
			let result;
			let gains = [];
			let link;
			if (list.length) {
				result = await player.chooseButtonTarget({
					createDialog: [
						"枯心：请选择一项执行",
						[list.flatMap(([cards2, target]) => cards2.map((card) => [card, target])), (item, type, position, noclick, node) => {
							node = ui.create.buttonPresets.card(item[0], type, position, noclick);
							game.createButtonCardsetion(item[1].getName(true), node);
							return node;
						}],
						[["获得所有角色的展示牌", "获得一名角色的未展示牌"].map((item, i) => [i, item]), "tdnodes"],
						[(dialog) => {
							dialog.css({ top: get.is.phoneLayout() ? "20%" : "40%" });
							dialog.buttons.forEach((button) => {
								if (typeof button.link === "number") {
									button.style.setProperty("width", "200px", "important");
									button.style.setProperty("text-align", "left", "important");
								} else button.style.setProperty("opacity", "1", "important");
							});
							dialog.buttons = dialog.buttons.filter((button) => typeof button.link === "number");
						}, "handle"]
					],
					forced: true,
					filterTarget: lib.filter.notMe,
					selectTarget() {
						if (ui.selected.buttons.length) {
							const { link: link2 } = ui.selected.buttons[0];
							if (link2 === 1) return 1;
							return 0;
						}
						return 0;
					},
					filterOk() {
						if (ui.selected.buttons.length) {
							const { link: link2 } = ui.selected.buttons[0];
							if (link2 === 1) return ui.selected.targets.length === 1;
							return link2 === 0;
						}
						return false;
					},
					list,
					ai1(button) {
						const player2 = get.player();
						const cards2 = get.event().list?.map((i) => i[0]).flat() || [];
						const { num } = get.event().getTrigger();
						const { link: link2 } = button;
						if (typeof link2 !== "number") return 0;
						if (link2 === 1) {
							if (player2.isTurnedOver() && cards2.some((card) => get.suit(card, false) === "heart")) return 2;
							if (cards2.length <= num * 2 && game.hasPlayer((current) => current !== player2 && current.countCards("h", (cardx) => !cards2?.includes(cardx)) > cards2.length && get.attitude(player2, current) < 0)) return 2;
						}
						if (link2 === 0 && cards2.some((card) => get.suit(card, false) === "heart")) return 1;
						return 1;
					},
					ai2(target) {
						if (ui.selected.buttons[0].link === 0) return 1;
						const player2 = get.player();
						const cards2 = get.event().list?.map((i) => i[0]).flat() || [];
						return -get.attitude(player2, target) * target.countCards("h", (cardx) => !cards2?.includes(cardx));
					}
				}).forResult();
				if (!result?.links?.length) return;
				[link] = result.links;
				if (link === 0) {
					game.log(player, "选择了", "#g【枯心】", "的", "#y选项一");
					gains = list.flatMap(([cards2, target]) => cards2.filter((card) => lib.filter.canBeGained(card, player, target)));
				} else if (link === 1 && result?.targets?.length) {
					game.log(player, "选择了", "#g【枯心】", "的", "#y选项二");
					const [target] = result.targets;
					player.line(target);
					gains = target.getCards("h", (card) => !list.flatMap((i) => i[0]).includes(card) && lib.filter.canBeGained(card, player, target));
				}
			} else if (game.hasPlayer((target) => target !== player)) {
				const targets2 = game.filterPlayer((target) => target !== player);
				result = targets2.length === 1 ? {
					bool: true,
					targets: targets2
				} : await player.chooseTarget("枯心：选择一名其他角色获得其未展示的手牌", true, lib.filter.notMe).set("ai", (target) => {
					const player2 = get.player();
					return -get.attitude(player2, target) * target.countCards("h");
				}).forResult();
				if (result?.targets?.length) {
					game.log(player, "选择了", "#g【枯心】", "的", "#y选项二");
					const [target] = result.targets;
					player.line(target);
					gains = target.getCards("h", (card) => lib.filter.canBeGained(card, player, target));
				}
			}
			if (gains.length) {
				if (link == 0) for (const [cards, target] of list) {
					const cardsx = cards.filter((card) => lib.filter.canBeGained(card, player, target));
					if (cardsx.length) target.$give(cardsx, player);
				}
				else {
					const [target] = result.targets;
					target.$giveAuto(gains, player);
				}
				await player.gain(gains);
				await player.showCards(gains);
			}
			if (!gains.some((card) => get.suit(card, false) === "heart")) {
				if (gains.length) await player.discard(gains);
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			threaten(player, target) {
				if (target.getHp() === 1) return 2.5;
				return .5;
			},
			effect: { target(card, player, target) {
				if (!target._dekuxin_eff && get.tag(card, "damage") && target.getHp() > (player.hasSkillTag("damageBonus", true, {
					card,
					target
				}) ? 2 : 1)) {
					if (player.hasSkillTag("jueqing", false, target)) return [1, -2];
					target._dekuxin_eff = true;
					let gain = game.countPlayer((current) => {
						if (target === current) return 0;
						if (get.attitude(target, current) > 0) return 0;
						if (current.hasCard((cardx) => lib.filter.canBeGained(cardx, target, current, "twkuxin"), "h")) return .9;
						return 0;
					});
					delete target._dekuxin_eff;
					return [1, Math.max(0, gain)];
				}
			} }
		}
	},
	twsigu: {
		audio: "sxrmsigu",
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer((current) => player !== current);
		},
		usable: 1,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await target.judge((card) => {
				if ([
					4,
					5,
					6,
					8
				].includes(get.number(card))) return 2;
				if ([9, 12].includes(get.number(card))) return 1;
				return -1;
			}).forResult();
			if (!result?.number || result.number < 1 || result.number > 13) return;
			const name = get.info(event.name).pasts[result.number - 1];
			const skill = get.info(event.name).derivation[result.number - 1];
			const mark = `twsigu_${player.playerid}`;
			if (name && skill) {
				game.broadcastAll((player, name) => player.tempname.add(name), target, "tw_sxrm_caocao");
				await target.addAdditionalSkills(mark, [skill], true);
				target.addTip(mark, `似故 ${get.translation(skill)}`);
				target.setAvatar(target.name, name);
			} else player.chat("孩子你是谁？");
			await target.damage();
			await target.damage();
			if (name && skill) {
				if (Array.isArray(target.tempname)) game.broadcastAll((player, name) => player.tempname.remove(name), target, "tw_sxrm_caocao");
				target.removeAdditionalSkills(mark);
				target.removeTip(mark);
				target.setAvatar(target.name, target.name);
			}
		},
		ai: {
			order(item, player) {
				return get.order({ name: "sha" }) - .1;
			},
			result: { target(player, target) {
				const eff = get.damageEffect(target, player, player);
				const att = get.attitude(player, target);
				if (eff <= 0) {
					const numbers = [
						4,
						5,
						6,
						8,
						9,
						12
					];
					if (att > 0 && player.hasSkillTag("rejudge") && target.getHp() + target.hujia >= 5 && eff >= -2 && player.hasCards("he", (card) => numbers.includes(get.number(card)))) return .1;
					if (eff === 0 && att < 0) return -.1;
					return 0;
				}
				return -eff * get.threaten(target) / Math.sqrt(target.getHp() + target.hujia + 1) / Math.sqrt(target.countCards("h") + 1);
			} },
			tag: { damage: 1 }
		},
		pasts: [
			"chengong",
			"re_xiahoudun",
			"re_simayi",
			"re_guojia",
			"ol_xunyu",
			"sb_caopi",
			"jushou",
			"re_caochong",
			"re_xunyou",
			"yangxiu",
			"chengyu",
			"xizhicai",
			"shen_guanyu"
		],
		derivation: [
			"zhichi",
			"reganglie",
			"refankui",
			"new_reyiji",
			"oljieming",
			"fangzhu",
			"shibei",
			"rechengxiang",
			"zhiyu",
			"jilei",
			"benyu",
			"chouce",
			"new_wuhun"
		]
	},
	zhichi_sxrm_caocao: { audio: 1 },
	reganglie_sxrm_caocao: { audio: 1 },
	refankui_sxrm_caocao: { audio: 1 },
	reyiji_sxrm_caocao: { audio: 1 },
	oljieming_sxrm_caocao: { audio: 1 },
	fangzhu_sxrm_caocao: { audio: 1 },
	shibei_sxrm_caocao: { audio: 1 },
	rechengxiang_sxrm_caocao: { audio: 1 },
	zhiyu_sxrm_caocao: { audio: 1 },
	jilei_sxrm_caocao: { audio: 1 },
	benyu_sxrm_caocao: { audio: 1 },
	chouce_sxrm_caocao: { audio: 1 },
	wuhun_sxrm_caocao: { audio: 1 },
	twkuimu: {
		audio: 2,
		trigger: { global: "judge" },
		filter(event, player) {
			return event.player.hasCards("h");
		},
		round: 1,
		prompt2(event, player) {
			return `观看${get.translation(event.player)}所有手牌并选择一张代替之。若花色不为${get.translation(get.suit(event.player.judging[0]))}，你受到其造成的1点伤害`;
		},
		check(event, player) {
			const target = event.player;
			const cards = event.player.getCards("h");
			const judging = target.judging[0];
			const attitude = get.attitude(player, target);
			return cards.some((card) => {
				const diff = event.judge(card) - event.judge(judging);
				if (attitude > 0) return diff > 0;
				if (attitude < 0) return diff < 0;
				return false;
			});
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const judging = target.judging[0];
			if (!target.hasCards("h")) return;
			const result = await player.chooseCardButton(target.getCards("h"), 1, `窥目：选择${get.translation(target)}的一张手牌代替判定牌，若花色不为${get.translation(get.suit(judging))}，则你受到其造成的1点伤害`, true).set("forced", true).set("ai", (button) => {
				const card = button.link;
				const trigger2 = get.event().getTrigger();
				const judging = trigger2.player.judging[0];
				const result2 = trigger2.judge(card) - trigger2.judge(judging);
				const attitude = get.attitude(get.player(), trigger2.player);
				const val = get.value(card) / 4;
				if (attitude === 0 || result2 === 0) return 0;
				if (attitude > 0) return result2 - val;
				return -result2 - val;
			}).forResult();
			if (result?.links?.length) {
				game.broadcastAll((card, player) => {
					player.$throwordered(card.copy(), true).classList.add("thrownhighlight");
					ui.arena.classList.add("thrownhighlight");
				}, result.links[0], player);
				if (target.judging[0].clone) {
					target.judging[0].clone.classList.remove("thrownhighlight");
					game.broadcast((card) => {
						if (card.clone) card.clone.classList.remove("thrownhighlight");
					}, target.judging[0]);
					game.addVideo("deletenode", player, get.cardsInfo([target.judging[0].clone]));
				}
				await game.cardsDiscard(target.judging[0]);
				await target.lose(result.links).set("noOdering", true);
				trigger.player.judging[0] = result.links[0];
				trigger.orderingCards.addArray(result.links);
				game.log(trigger.player, "的判定牌改为", result.links[0]);
				await game.delay(2);
				if (get.suit(result.links[0]) != get.suit(judging)) await player.damage(target);
			}
		},
		ai: {
			rejudge: true,
			threaten: 1.5,
			tag: { rejudge: 1 }
		}
	},
	twmitu: {
		audio: "sxrmmitu",
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			event.result = await player.chooseTarget(get.prompt2(event.skill), [1, 3]).set("ai", (target) => {
				return get.attitude(get.player(), target);
			}).forResult();
		},
		async content(event, trigger, player) {
			event.targets.sortBySeat();
			for (const target of event.targets) {
				const next = target.draw(2);
				next.gaintag.add("twmitu");
				const result = (await next.forResult()).cards;
				if (result?.length) {
					await target.showCards(result, "密图");
					event[target.playerid] = result;
				}
				target.addTempSkill("twmitu_ai", "phaseChange");
			}
			for (const target of event.targets) {
				if (!player.isIn()) return;
				if (!game.hasPlayer((current) => target.canCompare(current))) continue;
				const result = await player.chooseTarget(`为${get.translation(target)}指定拼点目标`, (card, player, target) => {
					return get.event().comparer.canCompare(target);
				}, true).set("comparer", target).set("ai", (target) => {
					const { player, comparer } = get.event();
					return get.effect(target, { name: "sha" }, comparer, player);
				}).forResult();
				if (result.bool) {
					const targetx = result.targets[0], card = target.getCards("h").find((card) => card.hasGaintag("twmitu"));
					let bool = get.attitude(target, player) >= 0 ? get.effect(targetx, { name: "sha" }, target, target) > 0 : false;
					if (card && get.number(card) < 7 && get.attitude(target, player) > 0) bool = false;
					if ((await target.chooseBool(`是否与${get.translation(targetx)}进行拼点？`, "赢的角色视为对没赢的角色使用一张【杀】").set("choice", bool).forResult()).bool) {
						const result3 = await target.chooseToCompare(targetx).forResult();
						if (result3.winner) {
							const loser = [target, targetx].find((i) => i != result3.winner), sha = new lib.element.VCard({
								name: "sha",
								isCard: true
							});
							if (loser && result3.winner.canUse(sha, loser, false)) await result3.winner.useCard(sha, loser, false);
						}
					}
				}
			}
		},
		group: "twmitu_benghuai",
		subSkill: {
			ai: {
				charlotte: true,
				onremove(player) {
					player.removeGaintag("twmitu");
				},
				mod: { aiValue: (player, card, num) => {
					let evt = _status.event.getParent("twmitu", true);
					if (!evt || !evt.player || get.attitude(player, evt.player) <= 0) return;
					if (num > 0 && get.itemtype(card) === "card" && card.hasGaintag("twmitu")) return -666;
				} }
			},
			benghuai: {
				trigger: { global: "compare" },
				getIndex(event, player) {
					const evt = event.getParent("twmitu", true);
					if (!evt) return [];
					return [event.player, event.target].filter((current) => {
						if (!evt.targets.includes(current)) return false;
						const card = event[event.player == current ? "card1" : "card2"], showed = evt[current.playerid];
						return get.itemtype(card) == "card" && Array.isArray(showed) && !showed.includes(card);
					});
				},
				logTarget(event, player, name, index) {
					return index;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					await player.loseMaxHp();
				}
			}
		}
	},
	twqianliu: {
		audio: "sxrmqianliu",
		trigger: { global: "useCardToTargeted" },
		filter(event, player) {
			return get.distance(player, event.target) <= 1 && event.card?.name == "sha";
		},
		frequent: true,
		logTarget: "target",
		async content(event, trigger, player) {
			const cards = get.bottomCards(3);
			await game.cardsGotoOrdering(cards);
			const suits = cards.map((i) => get.suit(i)).toUniqued();
			if (suits.length === 1 || suits.length === cards.length) {
				if ((await player.chooseBool(`是否展示并获得${get.translation(cards)}？`).set("frequentSkill", event.name).forResult()).bool) {
					await player.showCards(cards);
					await player.gain(cards, "gain2");
					return;
				}
			}
			const result = await player.chooseToMove().set("list", [["牌堆顶"], ["牌堆底", cards]]).set("prompt", "点击或拖动将牌移动到牌堆顶或牌堆底").set("processAI", (list) => {
				let cards = list[1][1], player = _status.event.player, target = _status.currentPhase || player, name = _status.event.getTrigger()?.name, countWuxie = (current) => {
					let num = current.getKnownCards(player, (card) => {
						return get.name(card, current) === "wuxie";
					});
					if (num && current !== player) return num;
					let skills = current.getSkills("invisible").concat(lib.skill.global);
					game.expandSkills(skills);
					for (let i = 0; i < skills.length; i++) {
						let ifo = get.info(skills[i]);
						if (!ifo) continue;
						if (ifo.viewAs && typeof ifo.viewAs != "function" && ifo.viewAs.name == "wuxie") {
							if (!ifo.viewAsFilter || ifo.viewAsFilter(current)) {
								num++;
								break;
							}
						} else {
							let hiddenCard = ifo.hiddenCard;
							if (typeof hiddenCard == "function" && hiddenCard(current, "wuxie")) {
								num++;
								break;
							}
						}
					}
					return num;
				}, top = [];
				switch (name) {
					case "phaseJieshu":
						target = target.next;
						cards.sort((a, b) => {
							return get.value(b, target) - get.value(a, target);
						});
						while (cards.length) if (get.value(cards[0], target) > 6) top.push(cards.shift());
						else break;
						return [top, cards];
					case "phaseZhunbei": {
						let att = get.sgn(get.attitude(player, target)), judges = target.getCards("j"), needs = 0, wuxie = countWuxie(target);
						for (let i = Math.min(cards.length, judges.length) - 1; i >= 0; i--) {
							let j = judges[i];
							j.viewAs && (j.viewAs, j.cards);
							if (wuxie > 0 && get.effect(target, j, target, target) < 0) {
								wuxie--;
								continue;
							}
							let judge = get.judge(j);
							cards.sort((a, b) => {
								return (judge(b) - judge(a)) * att;
							});
							if (judge(cards[0]) * att < 0) {
								needs++;
								continue;
							} else top.unshift(cards.shift());
						}
						if (needs > 0 && needs >= judges.length) return [top, cards];
						cards.sort((a, b) => {
							return (get.value(b, target) - get.value(a, target)) * att;
						});
						while (needs--) top.unshift(cards.shift());
						while (cards.length) if (get.value(cards[0], target) > 6 == att > 0) top.push(cards.shift());
						else break;
						return [top, cards];
					}
					default:
						cards.sort((a, b) => {
							return get.value(b, target) - get.value(a, target);
						});
						while (cards.length) if (get.value(cards[0], target) > 6) top.push(cards.shift());
						else break;
						return [top, cards];
				}
			}).forResult();
			let top = result.moved[0], bottom = result.moved[1];
			top.reverse();
			for (let i = 0; i < top.length; i++) ui.cardPile.insertBefore(top[i], ui.cardPile.firstChild);
			for (let i = 0; i < bottom.length; i++) ui.cardPile.appendChild(bottom[i]);
			game.addCardKnower(top, player);
			game.addCardKnower(bottom, player);
			player.popup(get.cnNumber(top.length) + "上" + get.cnNumber(bottom.length) + "下");
			game.log(player, "将" + get.cnNumber(top.length) + "张牌置于牌堆顶");
			game.updateRoundNumber();
			await game.delayx();
		}
	}
};
// character/tw/translate.js
var translates = {
	tw_yj_dongzhuo: "TW☆董卓",
	tw_yj_dongzhuo_prefix: "TW|☆",
	twxiongjin: "雄进",
	twxiongjin_info: "每轮每项各限一次。①出牌阶段开始时，你可以摸X张牌，然后本回合的弃牌阶段开始时，你弃置所有非基本牌。②其他角色的出牌阶段开始时，你可以令其摸X张牌，然后本回合的弃牌阶段开始时，其弃置所有基本牌（X为你已损失的体力值，至少为1，至多为4）。",
	twzhenbian: "镇边",
	twzhenbian_info: "锁定技。①你的手牌上限等于体力上限。②有牌非因使用进入弃牌堆后，你记录这些牌的花色，然后若你因此记录了至少四种花色且你的体力上限小于8，则你清除记录，增加1点体力上限并摸一张牌。",
	tw_pot_sunchen: "TW势孙綝",
	tw_pot_sunchen_prefix: "TW|势",
	twnigu: "逆固",
	twnigu_info: "出牌阶段限一次，你可以弃置任意张花色不同的牌，令攻击范围内的角色同时选择是否交给你一张牌。",
	twlulian: "戮连",
	twlulian_info: `锁定技，你使用手牌结算后，若你没有此类别的手牌，且有目标角色：体力值小于等于你，横置此牌所有目标；装备区牌数小于等于你，你摸一张牌。${get.poptip("rule_chengshi")}：你对一名角色造成1点火焰伤害。`,
	tw_jushou: "TW界沮授",
	tw_jushou_prefix: "TW|界",
	twjianying: "渐营",
	twjianying_info: "①当你使用与你使用的上一张牌点数或花色相同的牌时，你可以摸一张牌。②每回合限一次，你可以将一张牌当做你使用的上一张非装备牌使用且无次数限制。若你于此阶段内使用的上一张牌有花色，则此牌的花色视为上一张牌的花色。③你使用的牌与你使用的上一张牌：点数相同，则无距离限制；花色相同，则无次数限制。",
	huan_fazheng: "幻法正",
	huan_fazheng_prefix: "幻",
	twanshu: "暗疏",
	twanshu_info: "出牌阶段限一次，你可弃置一名角色至多两个区域内的各一张牌，然后将这些牌交给另一名角色，该角色使用其中的：①非伤害牌结算后摸一张牌；②伤害类牌无次数限制。",
	twtongce: "通策",
	twtongce_info: `游戏开始时，你获得技能${get.poptip("twyishi")}，然后你可令一名其他角色交给你一张牌并获得${get.poptip("twyishi")}。`,
	twyishi: "弈势",
	twyishi_info: "转换技，每回合限一次，当你的体力值变化后，阳：你可弃置X张牌并回复1点体力；阴：你可对自己造成1点伤害并摸X+1张牌（X为你已损失体力值）。",
	huan_xiaoqiao: "幻小乔",
	huan_xiaoqiao_prefix: "幻",
	twshuyin: "姝音",
	twshuyin_info: "你每回合首次使用一种花色的牌后，你可以摸一张牌并选择一项：1.你下次使用的牌（装备牌与延时锦囊牌除外）额外结算X次（X为“芳妍”牌包含的花色数-1且至少为1）；2.令一名角色将一张牌作为“芳妍”牌置于你的武将牌上。",
	twfangyan: "芳妍",
	twfangyan_info: "锁定技，结束阶段或当你的体力值减少后，你可以获得武将牌上所有“芳妍”牌并摸等量张牌。除“芳妍”牌包含的花色外，你所有其他牌的花色均视为♥️。",
	tw_baosanniang: "TW鲍三娘",
	tw_baosanniang_prefix: "TW",
	twshuyong: "姝勇",
	twshuyong_info: "当你使用或打出【杀】时，你可以获得一名其他角色区域里的一张牌，若本轮你以此法获得其区域里的牌数大于2，其摸一张牌。",
	twxushen: "许身",
	twxushen_info: `限定技，每轮开始时或出牌阶段，你可以摸至多四张牌并失去等量体力；若你因此进入了濒死状态，你脱离濒死状态后，可以将${get.poptip("twwushen")}、${get.poptip("redangxian")}、${get.poptip("rezhiman")}中的任意个分配给本次濒死结算中令你回复过体力的角色（若其已有对应技能则摸三张牌）。`,
	twzhennan: "镇南",
	twzhennan_info: "一名角色使用普通锦囊牌指定第一个目标后，若目标数量大于X且包含你（X为使用者的体力值，至少为1），你可以对一名角色造成1点伤害。",
	tw_sb_yl_luzhi: "TW谋卢植",
	tw_sb_yl_luzhi_prefix: "TW|谋",
	twsbmingren: "明任",
	twsbmingren_info: "①游戏开始时，你摸三张牌，然后将一张手牌置于你的武将牌上，称为“任”。②结束阶段，你可以用一张手牌替换“任”。",
	twsbzhenliang: "贞良",
	twsbzhenliang_info: "转换技，阳：出牌阶段限一次，你可以弃置X张与“任”颜色相同的牌并对攻击范围内的一名角色造成1点伤害（X为你与其体力值之差且X至少为1）。阴：你的回合外，一名角色使用或打出牌结算完成后，若此牌与“任”类别相同，则你可以令至多两名角色各摸两张牌。",
	huan_sunce: "幻孙策",
	huan_sunce_prefix: "幻",
	twliwu: "励伍",
	twliwu_info: `锁定技，有角色的${get.poptip("twguose_tip")}发生变化后，你摸一张牌，若其中有基本牌，你本轮下一次造成伤害+1。`,
	twsaoting: "扫庭",
	twsaoting_info: "转换技，阳：你可将一张伤害牌当【决斗】使用；阴：你可将一张伤害牌当【酒】使用。若你以此法使用牌指定了已受伤角色为目标，你摸一张牌。",
	twjianyan: "翦魇",
	twjianyan_info: `${get.poptip("rule_chihengji")}，游戏开始时，你令所有角色获得${get.poptip("twhuju")}。当有角色进入濒死状态时，你可以选择任意角色（数量可为0），你令这些角色失去${get.poptip("twhuju")}，然后你回复等量体力并获得等量的非伤害牌。将其余角色的${get.poptip("twhuju")}转化为“阴”，然后入幻。`,
	twhuju: "虎踞",
	twhuju_info: `锁定技，转换技，阳：你令${get.poptip("twjianyan")}拥有者的手牌上限+1；阴：你令${get.poptip("twjizhi")}拥有者的出【杀】次数+1。`,
	twsuzhen: "肃阵",
	twsuzhen_info: `锁定技，有角色的${get.poptip("twguose_tip")}发生变化后，你获得其一张牌（若目标为你，则改为展示），若其中有基本牌，你回复1点体力。`,
	twdangjiang: "荡疆",
	twdangjiang_info: "转换技，阳：你可将一张非伤害牌当【无中生有】使用；阴：你可以将一张非伤害牌当无距离限制的任意【杀】使用。若你以此法使用牌指定了未受伤角色为目标，你摸一张牌。",
	twjizhi: "寄志",
	twjizhi_info: `${get.poptip("rule_chihengji")}，当你进入濒死状态时，你可以选择任意角色，你令这些角色失去${get.poptip("twhuju")}，然后你回复等量体力并获得等量的伤害牌。将其余角色的${get.poptip("twhuju")}转化为“阳”，然后退幻。`,
	tw_pot_huanjie: "TW势桓阶",
	tw_pot_huanjie_prefix: "TW|势",
	twpotgongmou: "共谋",
	twpotgongmou_info: `准备阶段，你可以与一名其他角色交换手牌，若如此做，你摸一张牌且获得技能${get.poptip("qice")}至本回合结束。`,
	tw_lingju: "TW灵雎",
	tw_lingju_prefix: "TW",
	twjieyuan: "竭缘",
	twjieyuan_info: "当你对体力值大于等于你的其他角色造成伤害时，你可以弃置一张黑色手牌，令此伤害+1。当你受到体力值大于等于你的其他角色造成的伤害时，你可以弃置一张红色手牌，令此伤害-1。",
	twjieyuan2: "竭缘·改",
	twjieyuan2_info: "当你对体力值大于等于你的其他角色造成伤害时，你可以重铸一张牌，令此伤害+1。当你受到体力值大于等于你的其他角色造成的伤害时，你可以重铸一张牌，令此伤害-1。",
	twfenxin: "焚心",
	twfenxin_info: `使命技。①游戏开始时，你选择一名其他角色，你与其互相计算距离视为1。②当你或其受到伤害后，你摸一张牌。③成功：当你与其累计受到4点以上伤害或其死亡后，你修改${get.poptip("twjieyuan")}为${get.poptip("twjieyuan2")}。④失败：当你进入濒死状态时，你将体力回复至1点。`,
	twfucheng: "浮沉",
	twfucheng_info: `锁定技，回合开始时，若你的手牌均为：黑色，你获得${get.poptip("sbwushuang")}；红色，你获得${get.poptip("sbbiyue")}。`,
	tw_sb_xiahoudun: "TW谋夏侯惇",
	tw_sb_xiahoudun_prefix: "TW谋",
	twsbganglie: "刚烈",
	twsbganglie_info: "出牌阶段限一次。你可以选择任意名本局游戏对你造成过伤害且你未以此法选择过的角色，你对其造成2点伤害。",
	twsbqingjian: "清俭",
	twsbqingjian_info: "锁定技。①当有一张牌不因使用而进入弃牌堆后，若你的“清俭”数小于X，你将此牌置于你的武将牌上，称为“清俭”（X为你的体力值+1，且至少为1）。②出牌阶段结束时，你将所有“清俭”分配给任意角色。",
	tw_shen_guanyu: "TW神关羽",
	tw_shen_guanyu_prefix: "TW神",
	twwushen: "武神",
	twwushen_info: "锁定技。①你的♥手牌均视为普【杀】。②你于每阶段使用的第一张【杀】不可被响应。③你使用♥【杀】无距离和次数限制。④当你使用♥【杀】选择目标后，你令所有拥有“梦魇”标记的角色均成为此【杀】的目标。",
	twwuhun: "武魂",
	twwuhun_info: "锁定技。①当你受到其他角色造成的1点伤害后，你令伤害来源获得1枚“梦魇”标记。②当你对有“梦魇”标记的其他角色造成伤害后，你令其获得一枚“梦魇”标记。③当你死亡时，你可进行判定。若结果不为【桃】或【桃园结义】，则你选择至少一名拥有“梦魇”标记的角色。令这些角色各自失去X点体力（X为其“梦魇”标记数）。",
	tw_shen_lvmeng: "TW神吕蒙",
	tw_shen_lvmeng_prefix: "TW神",
	twshelie: "涉猎",
	twshelie_info: "摸牌阶段，你可以改为亮出牌堆顶的五张牌，然后选择获得其中花色不同的牌各一张。每轮限一次，结束阶段，若你本回合使用的花色数不小于4，你执行一个额外的摸牌阶段或出牌阶段（不能连续选择执行相同项）。",
	twgongxin: "攻心",
	twgongxin2: "攻心",
	twgongxin3: "攻心",
	twgongxin_info: "出牌阶段限一次，你可以观看一名其他角色的手牌，然后你可以展示其中一张牌并选择一项：1.弃置此牌；2.将此牌置于牌堆顶。若该角色手牌中的花色数因此减少，其不能响应你本回合使用的下一张牌。",
	tw_beimihu: "TW卑弥呼",
	tw_beimihu_prefix: "TW",
	nashime: "难升米",
	tw_xiahouba: "TW夏侯霸",
	tw_xiahouba_prefix: "TW",
	tw_zumao: "TW祖茂",
	tw_zumao_prefix: "TW",
	tw_caoang: "TW曹昂",
	tw_caoang_prefix: "TW",
	tw_dingfeng: "TW丁奉",
	tw_dingfeng_prefix: "TW",
	tw_caohong: "TW将曹洪",
	tw_caohong_prefix: "TW将",
	tw_maliang: "TW马良",
	tw_maliang_prefix: "TW",
	twyanqin: "姻亲",
	twyanqin_info: "准备阶段，你可以将势力变更为魏或蜀。",
	twbaobian: "豹变",
	twbaobian_info: "当你使用【杀】或【决斗】造成伤害时，若目标角色的势力与你相同，则你可以防止此伤害，然后其将手牌数补充至与体力值相同。若不同且其手牌数大于体力值，则你可以将其手牌弃置至与其体力值相同。",
	twtijin: "替巾",
	twtijin_info: "当你攻击范围内的一名其他角色使用【杀】指定另一名其他角色为目标时，你可以将此【杀】的目标改为你。若如此做，此【杀】结算完成后，你弃置该角色的一张牌。",
	twxiaolian: "孝廉",
	twxiaolian_info: "当一名其他角色使用【杀】指定另一名其他角色为目标时，你可以将此【杀】的目标改为你。若如此做，当你受到此【杀】的伤害后，你可以将一张牌置于此【杀】原目标的武将牌旁，称为“马”，且令其获得如下效果：其他角色计算至其的距离+X（X为其武将牌旁的“马”数）。",
	twqijia: "弃甲",
	twqijia_info: "出牌阶段，你可以弃置一张装备区内的牌（每种类型的装备牌限一次），然后视为对攻击范围内的一名其他角色使用了一张【杀】。",
	twzhuchen: "诛綝",
	twzhuchen_info: "出牌阶段，你可以弃置一张【桃】或【酒】并选择一名其他角色。你与其的距离视为1直到此阶段结束。",
	twhuzhu: "护主",
	twhuzhu_info: "出牌阶段限一次，若你的装备区内有牌，则你可以令一名其他角色交给你一张手牌，然后获得你装备区内的一张牌。若其体力值不大于你，则你可以令其回复1点体力。",
	twliancai: "敛财",
	twliancai_info: "结束阶段，你可以将武将牌翻面，然后获得一名其他角色装备区内的一张牌。当你的武将牌翻面时，你可以将手牌补至与体力值相同。",
	twrangyi: "攘夷",
	twrangyi2: "攘夷",
	twrangyi_info: "出牌阶段限一次，你可以将所有手牌交给一名其他角色，然后令其选择一项：1.使用其中的一张牌，并于此牌被使用时将其余的牌交还给你。2.受到来自你的1点伤害。",
	twbaimei: "白眉",
	twbaimei_info: "锁定技，若你没有手牌，则防止你受到的所有属性伤害和锦囊牌造成的伤害。",
	chijie: "持节",
	chijie_info: "游戏开始时，你可以选择一个现存势力，你的势力视为该势力。",
	waishi: "外使",
	waishi_info: "出牌阶段限一次，你可以用至多X张牌交换一名其他角色等量的手牌（X为现存势力数），然后若其与你势力相同或手牌多于你，你摸一张牌。",
	renshe: "忍涉",
	renshe_info: "当你受到伤害后，你可以选择一项：将势力改为现存的另一个势力；或可以额外发动一次“外使”直到你的下个出牌阶段结束；或与另一名其他角色各摸一张牌。",
	tw_yj_fazheng: "TW☆法正",
	tw_yj_fazheng_prefix: "TW|☆",
	cangjia: "藏铗",
	cangjia_info: "锁定技，你于出牌阶段外获得牌时，记录此牌花色；当你成为其他角色使用未记录花色牌的目标后，除非其弃置一张牌，否则此牌对你无效。",
	duohui: "堕洄",
	duohui_info: "其他角色的准备阶段，其可以交给你一张牌，然后你须选择一项：1.交给其另一张同花色牌；2.令其摸一张牌。",
	yueyuan: "跃渊",
	yueyuan_info: `出牌阶段限四次，你可以摸${get.poptip("cangjia")}记录花色数张牌，然后清除一个花色记录。`,
	tw_gexuan: "TW葛玄",
	tw_gexuan_prefix: "TW",
	twdanfa: "丹法",
	twdanfa_info: "当你使用或打出的牌结算结束后，若此牌花色与你拥有的「丹」均不相同，你可以将此牌置于你的武将牌上，称为「丹」。",
	twlingbao: "灵宝",
	twlingbao_info: "出牌阶段，你可以弃置两张花色不同的「丹」并摸两张牌，然后根据其情况执行如下效果：均为红色，你令一名角色从牌堆中获得两张基本牌；均为黑色，你弃置一名角色至多两个不同区域的共计至多两张牌；颜色不同，你令一名角色摸两张牌，另一名角色弃一张牌。然后若你于本回合弃置过两张相同花色的「丹」，则此技能失效直到回合结束。",
	twsidao: "司道",
	twsidao_info: `游戏开始时，你从${get.poptip("gx_lingbaoxianhu")}、${get.poptip("gx_taijifuchen")}和${get.poptip("gx_chongyingshenfu")}中选择一张“法宝”置入装备区。准备阶段，若你以此法选择的法宝在牌堆/弃牌堆中，则你使用之。`,
	gx_lingbaoxianhu: "灵宝仙壶",
	gx_lingbaoxianhu_info: "锁定技，当你造成点数大于1的伤害后，或有角色死亡后，你加1点体力上限并回复1点体力。",
	gx_taijifuchen: "太极拂尘",
	gx_taijifuchen_info: "锁定技，当你使用【杀】指定目标后，你令目标角色选择一项：①弃置一张牌，若此牌和【杀】花色相同，则你获得之。②其不可响应此【杀】。",
	gx_chongyingshenfu: "冲应神符",
	gx_chongyingshenfu_info: "锁定技。①当你受到牌造成的伤害后，你记录此牌的名称。②当你受到〖冲应神符①〗记录过的牌造成的伤害时，你令此牌伤害-1。",
	tw_dongzhao: "TW董昭",
	tw_dongzhao_prefix: "TW",
	twmiaolve: "妙略",
	twmiaolve_info: `游戏开始时，你获得两张${get.poptip("dz_mantianguohai")}。当你受到1点伤害后，你可选择：①获得一张${get.poptip("dz_mantianguohai")}并摸一张牌。②获得一张${get.poptip("rule_zhinang")}。`,
	twyingjia: "迎驾",
	twyingjia_info: "一名角色的回合结束时，若你本回合内使用过两张或更多的同名锦囊牌，则你可弃置一张手牌并令一名角色进行一个额外回合。",
	dz_mantianguohai: "瞒天过海",
	dz_mantianguohai_info: "此牌不计入拥有者的手牌上限。出牌阶段，对一至两名区域内有牌的其他角色使用。你获得目标角色区域内的一张牌，然后依次交给每名目标角色各一张牌。",
	jiachong: "TW贾充",
	jiachong_prefix: "TW",
	beini: "悖逆",
	beini_info: "出牌阶段限一次，你可以选择一名体力值不小于你的角色，令你或其摸两张牌，然后未摸牌的角色视为对摸牌的角色使用一张【杀】。",
	dingfa: "定法",
	dingfa_info: "弃牌阶段结束时，若本回合你失去的牌数不小于你的体力值，你可以选择一项：1、回复1点体力；2、对一名其他角色造成1点伤害。",
	duosidawang: "朵思大王",
	equan: "恶泉",
	equan_info: "锁定技。①当有角色于你的回合内受到伤害后，其获得X枚“毒”（X为伤害值）。②准备阶段，你令所有拥有“毒”标记的角色移去所有“毒”标记并失去等量的体力。③当有角色因〖恶泉②〗进入濒死状态时，你令其所有技能失效直到回合结束。",
	manji: "蛮汲",
	manji_info: "锁定技，其他角色失去体力后，若你的体力值：不大于该角色，你回复1点体力；不小于该角色，你摸一张牌。",
	wuban: "TW吴班",
	wuban_prefix: "TW",
	jintao: "进讨",
	jintao_info: "锁定技，你使用【杀】无距离限制且次数上限+1。你于出牌阶段内使用的第一张【杀】伤害+1，第二张【杀】不可被响应。",
	yuejiu: "TW乐就",
	yuejiu_prefix: "TW",
	cuijin: "催进",
	cuijin_info: "当你或你攻击范围内的角色使用【杀】时，你可以弃置一张牌并获得如下效果：此【杀】的伤害值基数+1，且当此【杀】结算结束后，若未造成过伤害，则你摸一张牌并对使用者造成1点伤害。",
	tw_zhaoxiang: "TW赵襄",
	tw_zhaoxiang_prefix: "TW",
	twfuhan: "扶汉",
	twfuhan_info: `限定技，准备阶段开始时，你可以移去所有“梅影”标记，然后从五张未登场的蜀势力武将牌中选择一名获得其所有技能，将体力上限数调整为以此技能移去所有“梅影”标记的数量（最少为2，最多为8）并回复1点体力，然后从牌堆/弃牌堆/场上获得${get.poptip("meiyingqiang")}。`,
	twqueshi: "鹊拾",
	twqueshi_info: `游戏开始时，你将${get.poptip("meiyingqiang")}置于你的装备区。`,
	meiyingqiang: "梅影枪",
	meiyingqiang_info: "当你于其他角色的回合内第一次失去牌时，你可以使用一张【杀】。",
	tw_fuwan: "TW伏完",
	tw_fuwan_prefix: "TW",
	twmoukui: "谋溃",
	twmoukui_info: `当你使用【杀】指定目标后，你可以选择一项：①摸一张牌；②弃置该角色的一张牌；③${get.poptip("rule_beishui")}：若此【杀】未因造成伤害而令该角色进入过濒死状态，则该角色弃置你的一张牌。`,
	tw_yujin: "SP于禁",
	tw_yujin_prefix: "SP",
	xinzhenjun: "镇军",
	xinzhenjun_info: "出牌阶段开始时，你可以将一张牌交给一名其他角色，令其选择是否使用一张不为黑色的【杀】。若其选择是，则你于此【杀】结算完成后摸X+1张牌（X为此【杀】造成的伤害总点数）。若其选择否，则你可以对其或其攻击范围内的一名其他角色造成1点伤害。",
	tw_hucheer: "TW胡车儿",
	tw_hucheer_prefix: "TW",
	twshenxing: "神行",
	twshenxing_info: "锁定技，若你的装备区内没有坐骑牌，则你至其他角色的距离-1且手牌上限+1。",
	twdaoji: "盗戟",
	twdaoji_info: "出牌阶段限一次，你可以弃置一张非基本牌并选择一名攻击范围内的角色，获得其一张牌。若你以此法得到的牌为：基本牌，你摸一张牌；装备牌，你使用此牌并对其造成1点伤害。",
	tw_hejin: "TW何进",
	tw_hejin_prefix: "TW",
	twmouzhu: "谋诛",
	twmouzhu_info: "出牌阶段限一次，你可以选择一名其他角色A。你令除A外所有体力值小于等于你的其他角色依次选择是否交给你一张牌。若你以此法得到的牌数X：等于0，你和所有进行选择的角色依次失去1点体力。大于0，你令A选择由你视为对其使用一张伤害值基数为X的【杀】或【决斗】。",
	twyanhuo: "延祸",
	twyanhuo_info: "当你死亡时，你可以选择一项：①令一名其他角色弃置X张牌。②令X名其他角色依次弃置一张牌。（X为你的牌数）",
	tw_mayunlu: "TW马云騄",
	tw_mayunlu_prefix: "TW",
	twfengpo: "凤魄",
	twfengpo_info: "①当你使用【杀】或【决斗】指定唯一目标后，你可观看目标角色的手牌并选择一项：⒈摸X张牌。⒉令此牌的伤害值基数+X（X为其手牌中的♦数）。②当你杀死一名角色后，你将〖凤魄①〗中的“♦数”改为“红色牌数”。",
	tw_re_caohong: "TW曹洪",
	tw_re_caohong_prefix: "TW",
	twyuanhu: "援护",
	twyuanhu_info: `出牌阶段限一次。你可将一张装备牌置入一名角色的装备区内。若此牌为：武器牌，你弃置与其距离为1的另一名角色区域的一张牌；防具牌，其摸一张牌；坐骑牌或宝物牌，其回复1点体力。然后若其体力值或手牌数不大于你，则你摸一张牌，且你可以于本回合的结束阶段发动一次${get.poptip("twyuanhu")}。`,
	twjuezhu: "决助",
	twjuezhu_info: `限定技，准备阶段，你可废除一个坐骑栏，令一名角色获得${get.poptip("feiying")}并废除判定区。该角色死亡后，你恢复以此法废除的装备栏。`,
	tw_zangba: "TW臧霸",
	tw_zangba_prefix: "TW",
	twhanyu: "捍御",
	twhanyu_info: "锁定技，游戏开始时，你获得牌堆中的基本牌、锦囊牌和装备牌各一张。",
	twhengjiang: "横江",
	twhengjiang_info: "出牌阶段限一次，当你使用基本牌或普通锦囊牌指定唯一目标后，你可将此牌的目标改为攻击范围内的所有合法目标，然后你于此牌结算结束后摸X张牌（X为因响应此牌而使用或打出过牌的角色数）。",
	tw_huojun: "TW霍峻",
	tw_huojun_prefix: "TW",
	twsidai: "伺怠",
	twsidai_info: "限定技，出牌阶段，你可以将手牌区内的所有基本牌当做【杀】使用（无距离和次数限制）。若此牌对应的实体牌中：包含【闪】，则目标角色成为此牌的目标后，需弃置一张基本牌，否则不可响应此牌；包含【桃】，则当目标角色受到此牌的伤害后，其减1点体力上限；包含【酒】，则当目标角色受到此牌的伤害时，此伤害×2。",
	twjieyu: "竭御",
	twjieyu_info: "每轮限一次。结束阶段开始时，或当你于一轮内第一次受到伤害后，你可以弃置所有手牌，然后从弃牌堆中获得不同牌名的基本牌各一张。",
	tw_liuhong: "TW刘宏",
	tw_liuhong_prefix: "TW",
	twyujue: "鬻爵",
	twyujue_give: "鬻爵",
	twyujue_info: "①其他角色的出牌阶段内，可以交给你任意张牌（每阶段上限为两张）。②当你于回合外获得其他角色的一张牌后，你可令其选择本回合内未选择过的一项：⒈弃置攻击范围内一名角色的一张牌。⒉下一次使用牌时，从牌堆中获得一张同类别的牌。",
	twgezhi: "革制",
	twgezhi_info: "①当你于出牌阶段内首次使用某种类别的牌时，你可以重铸一张手牌。②出牌阶段结束时，若你本阶段内因〖革制①〗失去过至少两张牌，则你可以令一名角色选择获得一个其未获得过的效果：⒈攻击范围+2；⒉手牌上限+2；⒊加1点体力上限。",
	twfengqi: "烽起",
	twfengqi_info: "主公技，锁定技。①其他群势力角色发动〖鬻爵①〗时，将每阶段上限改为四张。②以其他角色为目标的〖革制②〗结算结束后，目标角色可以获得其武将牌上的主公技。",
	twzhian: "治暗",
	twzhian_info: "每回合限一次。一名其他角色使用装备牌或延时锦囊牌后，你可选择：⒈弃置位于场上的此牌。⒉弃置一张手牌并获得位于场上的此牌。⒊对其造成1点伤害。",
	tw_zhangmancheng: "TW张曼成",
	tw_zhangmancheng_prefix: "TW",
	twfengji: "蜂集",
	twfengji_info: `出牌阶段开始时，若你没有“示”，则你可以将一张牌作为“示”置于武将牌上并${get.poptip("rule_shifa")}：从牌堆中获得X张与“示”牌名相同的牌，然后移去“示”。`,
	twyiju: "蚁聚",
	twyiju_info: "若你的武将牌上有“示”，则：①你使用【杀】的次数上限和攻击范围的基数改为你的体力值。②当你受到伤害时，你移去“示”，且令此伤害+1。",
	twbudao: "布道",
	twbudao_info: `限定技，准备阶段，你可减1点体力上限，回复1点体力并选择获得一个${get.poptip("twbudao")}技能池里的技能（三选一）。然后你可以令一名其他角色也获得此技能并交给你一张牌。`,
	twzhouhu: "咒护",
	twzhouhu_info: `出牌阶段限一次。你可以弃置一张红色手牌并${get.poptip("rule_shifa")}：回复X点体力。`,
	twharvestinori: "丰祈",
	twharvestinori_info: `出牌阶段限一次。你可以弃置一张黑色手牌并${get.poptip("rule_shifa")}：摸2X张牌。`,
	twzuhuo: "阻祸",
	twzuhuo_info: `出牌阶段限一次。你可以弃置一张非基本牌并${get.poptip("rule_shifa")}：防止你受到的下X次伤害。`,
	twzhouzu: "咒诅",
	twzhouzu_info: `出牌阶段限一次。你可以对一名其他角色${get.poptip("rule_shifa")}：其弃置X张牌，然后你对其造成1点雷电伤害。`,
	twhuangjin: "黄巾",
	twhuangjin_info: "锁定技，当你一名角色使用【杀】指定你为目标时，若此【杀】有点数，你判定，若点数与此【杀】点数差值不大于1，则此【杀】对你无效。",
	twguimen: "鬼门",
	twguimen_info: "锁定技，当你弃置牌时，若其中有♠牌，你为每一张♠牌判定，若此牌点数与结果之差不大于1，你对一名其他角色造成2点雷电伤害。",
	twdidao: "地道",
	twdidao_info: "一名角色的判定牌生效前，你可以打出一张牌作为判定牌并获得原判定牌。若你以此法打出的牌与原判定牌颜色相同，你摸一张牌。",
	tw_chengpu: "TW程普",
	tw_chengpu_prefix: "TW",
	twlihuo: "疠火",
	twlihuo2: "疠火",
	twlihuo3: "疠火",
	twlihuo_info: "①当你声明使用普【杀】后，你可以将此【杀】改为火【杀】。此牌使用结算结束后，若有角色因此【杀】造成的伤害进入过濒死状态，则你失去1点体力。②当你使用火【杀】选择目标后，你可为此牌增加一个目标。",
	twchunlao: "醇醪",
	twchunlao_info: "①准备阶段，若场上没有“醇”，则你可将一名角色区域内的一张牌置于其武将牌上，称为“醇”。②一名角色使用【杀】时，若其有“醇”，则其可以交给你一张牌，令此【杀】的伤害值基数+1。③一名角色进入濒死状态时，若其有“醇”，则你可以移去“醇”并摸一张牌，然后令其回复1点体力。",
	tw_guohuai: "TW郭淮",
	tw_guohuai_prefix: "TW",
	twjingce: "精策",
	twjingce_info: "当你于出牌阶段使用第X张牌结算完毕后，你可以摸两张牌（X为你的体力值）。若此阶段你此前已摸过牌或本回合造成过伤害，你获得一枚“策”标记。",
	yuzhang: "御嶂",
	yuzhang_info: "你可以弃置一枚“策”标记，然后跳过一个阶段。当你受到伤害后，你可弃置一枚“策”标记，然后选择一项：⒈令伤害来源弃置两张牌；⒉令伤害来源本回合不能再使用或打出牌。",
	tw_caozhao: "曹肇",
	twfuzuan: "复纂",
	twfuzuan_info: "出牌阶段限一次/当你受到伤害后/当你对其他角色造成伤害后，你可选择一名拥有转换技的角色，变更其的一个转换技的状态。",
	twchongqi: "宠齐",
	twchongqi_info: `锁定技，游戏开始时，你令所有角色获得${get.poptip("twfeifu")}。然后你可减1点体力上限，令一名其他角色获得${get.poptip("twfuzuan")}。`,
	twfeifu: "非服",
	twfeifu_info: "锁定技，转换技。阳：当你成为【杀】的唯一目标后；阴：当你使用【杀】指定唯一目标后；目标角色须交给使用者一张牌。若此牌为装备牌，则使用者可使用此牌。",
	tw_wangchang: "TW王昶",
	tw_wangchang_prefix: "TW",
	twkaiji: "开济",
	twkaiji_info: "准备阶段，你可令至多X名角色各摸一张牌（X为本局游戏内进入过濒死状态的角色数+1）。若有角色以此法获得了非基本牌，则你摸一张牌。",
	twshepan: "慑叛",
	twshepan_info: "每回合限一次。当你成为其他角色使用牌的目标后，你可选择一项：⒈摸一张牌。⒉将其区域内的一张牌置于牌堆顶。然后若你的手牌数与其相等，则你将此技能的发动次数归零，且可以令此牌对你无效。",
	tw_wangcan: "TW王粲",
	tw_wangcan_prefix: "TW",
	twdianyi: "典仪",
	twdianyi_info: "锁定技，你的回合结束时，若你本回合内：造成过伤害，你弃置所有手牌；未造成过伤害，你将手牌数调整至四张。",
	twyingji: "应机",
	twyingji_wuxie: "应机",
	twyingji_info: "当你于回合外需要使用或打出一张基本牌或普通锦囊牌时，若你没有手牌，则你可摸一张牌，然后视为使用或打出此牌。",
	twshanghe: "觞贺",
	twshanghe_info: "限定技，当你进入濒死状态时，你可令所有其他角色依次交给你一张牌；若这些牌中没有【酒】，则你将体力回复至1点。",
	tw_wujing: "TW吴景",
	tw_wujing_prefix: "TW",
	twfenghan: "锋捍",
	twfenghan_info: "每回合限一次。当你使用【杀】或伤害类锦囊牌指定第一个目标后，你可令至多X名角色各摸一张牌（X为此牌的目标数）。",
	twcongji: "从击",
	twcongji_info: "当你的红色牌于回合外因弃置而进入弃牌堆后，你可令一名其他角色获得这些牌。",
	old_quancong: "TW全琮",
	old_quancong_prefix: "TW",
	zhenshan: "振赡",
	zhenshan_info: "每回合限一次，当你需要使用或打出一张基本牌时，你可以与一名手牌数少于你的角色交换手牌，视为使用或打出此牌。",
	tw_tianyu: "TW田豫",
	tw_tianyu_prefix: "TW",
	gz_tw_tianyu: "田豫",
	twzhenxi: "震袭",
	twzhenxi_info: `每回合限一次，当你使用【杀】指定其他角色为目标后，你可选择一项：1.弃置其至多X张手牌（X为你与其的距离）；2.移动其场上的一张牌。若其的体力值大于你或者其为全场体力值最高的角色，则你可以${get.poptip("rule_beishui")}。`,
	twyangshi: "扬师",
	twyangshi_info: "锁定技，当你受到伤害后，若你的攻击范围内包含所有其他角色，则你从牌堆中获得一张【杀】；否则，你的攻击范围+1。",
	tw_puyangxing: "濮阳兴",
	twzhengjian: "征建",
	twzhengjian_info: `游戏开始时，你选择获得一项效果：⒈其他角色的出牌阶段结束时，若其本阶段内未使用过非基本牌，则其须交给你一张牌，然后你可失去此效果并获得${get.poptip("twzhengjian")}的效果二。⒉其他角色的出牌阶段结束时，若其本阶段内未得到过牌，则其须交给你一张牌，然后你可失去此效果并获得${get.poptip("twzhengjian")}的效果一。`,
	twzhongchi: "众斥",
	twzhongchi_info: `锁定技，限定技，当你因${get.poptip("twzhengjian")}而得到牌后，若已经有至少X名角色因${get.poptip("twzhengjian")}而交给你过牌（X为游戏人数的一半且向上取整），则你回复2点体力，且于本局游戏内受到渠道为【杀】的伤害+1，且你将${get.poptip("twzhengjian")}中的“其须交给你一张牌”改为“你可对其造成1点伤害”。`,
	tw_bingyuan: "邴原",
	twbingde: "秉德",
	twbingde_info: `出牌阶段限一次。你可以选择一个本阶段未选择过的花色并弃置一张牌，你摸等同于本阶段你使用此花色的牌数，然后若你以此法弃置的牌的花色与你选择的花色相同，你令你此技能于此阶段发动的次数上限+1。`,
	twqingtao: "清滔",
	twqingtao_info: "①摸牌阶段结束时，你可以重铸一张牌。若此牌为【酒】或非基本牌，你摸一张牌。②结束阶段，若你本回合未发动〖清滔①〗，你可以发动〖清滔①〗。",
	tw_jiangji: "TW蒋济",
	tw_jiangji_prefix: "TW",
	twjichou: "急筹",
	twjichou_info: "①每回合限一次。你可以视为使用一张未被〖急筹①〗记录过的普通锦囊牌并记录此牌。②你无法响应或{使用对应实体牌包含你的手牌的}〖急筹①〗记录过的锦囊牌。③出牌阶段限一次。你可将手牌中任意张〖急筹①〗记录过的锦囊牌交给一名其他角色。",
	twjilun: "机论",
	twjilun_info: `当你受到伤害后，你可以摸X张牌（X为〖急筹①〗记录数且至少为1，至多为5），或视为使用一张〖急筹①〗记录过且未被此技能记录过的普通锦囊牌并记录此牌。`,
	tw_niufudongxie: "牛辅董翓",
	baonvezhi_faq: "关于暴虐值",
	baonvezhi_faq_info: "<br><li>当你造成或受到伤害后，你获得等量的暴虐值；<li>暴虐值的上限为5。",
	twjuntun: "军屯",
	twjuntun_info: `①游戏开始时或当其他角色死亡后，你可令一名角色获得${get.poptip("twxiongjun")}。②当其他角色造成伤害后，若其拥有${get.poptip("twxiongjun")}，你获得等同于此次伤害值的暴虐值。`,
	twxiongxi: "凶袭",
	twxiongxi_info: "出牌阶段限一次。你可以弃置X张牌对一名其他角色造成1点伤害（X为你的暴虐值与暴虐值上限之差）。",
	twxiafeng: "黠凤",
	twxiafeng_info: "出牌阶段开始时，你可消耗至多3点暴虐值并获得如下效果直到回合结束：你使用的前X张牌没有距离和次数限制且不可被响应，你的手牌上限+X（X为你以此法消耗的暴虐值）。",
	tw_bn_1: "1点",
	tw_bn_2: "2点",
	tw_bn_3: "3点",
	tw_bn_1_bg: "一",
	tw_bn_2_bg: "二",
	tw_bn_3_bg: "三",
	twxiongjun: "凶军",
	twxiongjun_info: `锁定技，每回合限一次。当你造成伤害后，所有拥有${get.poptip("twxiongjun")}的角色摸一张牌。`,
	tw_jianshuo: "蹇硕",
	twkunsi: "困兕",
	twkunsi_info: `出牌阶段，你可以视为对一名未以此法选择过的其他角色使用一张【杀】。若此【杀】未造成伤害，其获得${get.poptip("twlinglu")}直到你下回合开始，且当你成为其${get.poptip("twlinglu")}的目标后，其可令你于${get.poptip("twlinglu")}失败时进行两次结算。`,
	twlinglu: "令戮",
	twlinglu_info: `${get.poptip("rule_qiangling")}：①任务：执行角色于其下回合结束前造成的伤害不小于2点。②成功：其摸两张牌。③失败：其失去1点体力。`,
	tw_mateng: "TW马腾",
	tw_mateng_prefix: "TW",
	twxiongzheng: "雄争",
	twxiongzheng_info: "每轮开始时，你可以选择一名未以此法选择过的角色，称为“雄争”角色。若如此做，本轮结束时，你可以选择一项：1.视为对任意名本轮内未对“雄争”角色造成过伤害的角色依次使用一张【杀】；2.令任意名本轮对“雄争”角色造成过伤害的角色摸两张牌。",
	twluannian: "乱年",
	twluannian_info: `主公技，其他群势力角色的出牌阶段限一次。其可以弃置X张牌并对“雄争”角色造成1点伤害（X为所有角色于本轮发动${get.poptip("twluannian")}的次数+1）。`,
	tw_baoxin: "TW鲍信",
	tw_baoxin_prefix: "TW",
	twmutao: "募讨",
	twmutao_info: "出牌阶段限一次。你可以选择一名其他角色，令其将手牌中所有的【杀】依次交给其下家开始的每一名角色。然后其对最后一名以此法获得【杀】的角色A造成X点伤害（X为A手牌中【杀】的数量且至多为2）。",
	twyimou: "毅谋",
	twyimou_info: `当与你距离1以内的其他角色受到伤害后，你可以选择一项：1.令其从牌堆中获得一张【杀】；2.令其将一张手牌交给另一名角色并摸两张牌；3.${get.poptip("rule_beishui")}：将所有手牌交给其。`,
	tw_liufuren: "TW刘懿君",
	tw_liufuren_prefix: "TW",
	twzhuidu: "追妒",
	twzhuidu_info: `出牌阶段限一次。你可以选择一名已受伤的其他角色并选择一项：1.对其造成1点伤害；2.弃置其装备区里的一张牌；3.${get.poptip("rule_beishui")}：若该角色为女性，弃置一张牌。`,
	twshigong: "示恭",
	twshigong_info: "限定技，当你于回合外进入濒死状态时，你可以令当前回合角色选择一项：1.加1点体力上限并回复1点体力，摸一张牌，然后令你将体力回复至体力上限；2.弃置X张手牌，然后令你将体力回复至1点（X为其体力值）。",
	tw_wangling: "TW王凌",
	tw_wangling_prefix: "TW",
	twmibei: "秘备",
	twmibei_info: `使命技。①使命：使用每种类型且牌名不同的牌各两张。②成功：当你使用牌后，若你于本次事件完成了〖秘备①〗的使命，你获得${get.poptip("twmouli")}。③失败：出牌阶段结束时，若你本回合未使用过牌，你本回合手牌上限-1并重置${get.poptip("twmibei")}。`,
	twxingqi: "星启",
	twxingqi_info: `觉醒技，准备阶段，若场上的牌数大于你的体力值，你回复1点体力，然后若${get.poptip("twmibei")}：未完成，你从牌堆中获得每种类型的牌各一张；已完成，本局游戏你使用牌无距离限制。`,
	twmouli: "谋立",
	twmouli_backup: "谋立",
	twmouli_info: "每回合限一次。你可以使用牌堆中的一张基本牌。",
	tw_zhugeguo: "TW诸葛果",
	tw_zhugeguo_prefix: "TW",
	twqirang: "祈禳",
	twqirang_info: "当有装备牌进入你的装备区时，你可以从牌堆中获得一张锦囊牌，你本阶段使用此牌无距离限制且不可被响应，且当你使用此牌时，你可以为这张牌增加或减少一个目标。",
	twyuhua: "羽化",
	twyuhua_info: "锁定技。①你的非基本牌不计入手牌上限。②当你于回合外失去牌后，若其中有非基本牌，你可以卜算X，然后你可以摸X张牌（X为其中非基本牌数且至多为5）。",
	tw_fanchou: "TW樊稠",
	tw_fanchou_prefix: "TW",
	twxingluan: "兴乱",
	twxingluan_info: "结束阶段，你可以亮出牌堆顶的六张牌，然后你可以选择一种类型的牌并分配给任意角色（每名角色至多三张）。然后所有以此法得到过牌且得到的牌数不少于你的角色失去1点体力。",
	tw_xujing: "TW许靖",
	tw_xujing_prefix: "TW",
	twboming: "博名",
	twboming_info: "①出牌阶段限两次。你可以将一张牌交给一名其他角色。②结束阶段，若所有其他角色于此回合得到的牌数之和大于1，你摸两张牌。",
	twejian: "恶荐",
	twejian_info: "当其他角色得到你的牌后，若其有其他与此牌类型相同的牌，你可以令其选择一项：1.受到你造成的1点伤害；2.弃置这些牌。",
	tw_zhangfei: "TW张飞",
	tw_zhangfei_prefix: "TW",
	twxuhe: "虚吓",
	twxuhe_info: "当你使用的【杀】被【闪】抵消时，你可以令其选择一项：1.受到你造成的1点伤害；2.本回合你使用的下一张牌对其造成伤害时，此伤害+2。",
	tw_xuezong: "TW薛综",
	tw_xuezong_prefix: "TW",
	twjiexun: "诫训",
	twjiexun_info: `结束阶段，你可以选择一个花色并令一名其他角色摸等同于场上此花色牌数张牌，然后其弃置X张牌。若其以此法弃置了所有牌，你选择一项：1.摸X张牌，然后将X归零；2.修改${get.poptip("funan")}和此技能（X为此前此技能的发动次数）。`,
	twfunanx: "复难·改",
	twjiexunx: "诫训·改",
	twfunanx_info: "当其他角色使用或打出牌响应你使用的牌时，你可获得其使用或打出的牌。",
	twjiexunx_info: `结束阶段，你可选择一个花色并令一名其他角色摸等同于场上此花色牌数张牌，然后其弃置X张牌（X为此前此技能的发动次数）。`,
	tw_zhangning: "TW张宁",
	tw_zhangning_prefix: "TW",
	twxingzhui: "星坠",
	twxingzhui_info: `出牌阶段限一次。你可以失去1点体力并${get.poptip("rule_shifa")}：亮出牌堆顶2X张牌，若其中有黑色牌，则你可令一名其他角色获得这些黑色牌。若黑色牌的数量不小于X，则你对其造成X点雷电伤害。`,
	twjuchen: "聚尘",
	twjuchen_info: "结束阶段，若你的手牌数和体力值均不为全场最多，则你可以令所有角色弃置一张牌，然后你获得其中的红色牌。",
	tw_yufuluo: "于夫罗",
	twjiekuang: "竭匡",
	twjiekuang_info: "每回合限一次。当一名体力值小于你的角色成为其他角色使用基本牌或普通锦囊牌的唯一目标后，若没有角色处于濒死状态，你可以失去1点体力或减1点体力上限，将此牌的目标转移给你。然后此牌结算结束后，若此牌未造成伤害且此牌的使用者是你使用此牌名的牌的合法目标，你视为对此牌的使用者使用一张同名牌。",
	twneirao: "内扰",
	twneirao_info: `觉醒技，准备阶段，若你的体力值与体力上限之和不大于9，你失去${get.poptip("twjiekuang")}，弃置所有牌并从牌堆或弃牌堆中获得等量的【杀】，然后获得${get.poptip("twluanlve")}。`,
	twluanlve: "乱掠",
	twluanlve_info: "①出牌阶段，你可以将X张【杀】当做【顺手牵羊】对一名本阶段未成为过【顺手牵羊】的目标的角色使用（X为你以此法使用【顺手牵羊】的次数）。②当你使用牌时，若此牌为【顺手牵羊】，你令此牌不能被响应。",
	tw_fengxí: "冯习",
	twqingkou: "轻寇",
	twqingkou_info: "准备阶段，你可以视为对一名其他角色使用一张【决斗】。然后此牌的伤害来源摸一张牌，若伤害来源包括你，你跳过本回合的判定阶段和弃牌阶段。",
	tw_zhangji: "TW张既",
	tw_zhangji_prefix: "TW",
	twdingzhen: "定镇",
	twdingzhen_info: "每轮开始时，你可以选择任意名你至其距离不大于X的角色（X为你的体力值），这些角色选择一项：1.弃置一张【杀】；2.本轮其于回合内使用的第一张牌不能指定你为目标。",
	twyouye: "攸业",
	twyouye_info: "锁定技。①其他角色的结束阶段，若其本回合未对你造成过伤害且“蓄”数小于5，你将牌堆顶的牌置于武将牌上，称为“蓄”。②当你造成或受到伤害后，若你有“蓄”，你将所有“蓄”分配给任意角色（若当前回合角色存活，则你至少为当前回合角色分配一张）。",
	tw_xunchen: "TW荀谌",
	tw_xunchen_prefix: "TW",
	twweipo: "危迫",
	twweipo_info: `出牌阶段限一次。你可以令一名角色弃置一张牌，然后令其获得一张${get.poptip("binglinchengxiax")}或一张由你选择的${get.poptip("rule_zhinang")}牌。`,
	twmouzhi: "谋识",
	twmouzhi_info: "锁定技，当你受到伤害时，若伤害渠道对应的牌和你上次受到的伤害渠道对应的牌颜色相同，则你防止此伤害。",
	tw_jiangqing: "TW蒋钦",
	tw_jiangqing_prefix: "TW",
	twshangyi: "尚义",
	twshangyi_info: "出牌阶段限一次。你可以弃置一张牌并选择一名有手牌的其他角色，你令其观看你的手牌，然后你观看其手牌并选择一项：1.弃置其中一张牌；2.与其交换一张手牌。若你以此法弃置了其的黑色牌，或你与其交换的两张牌均为红色，你摸一张牌。",
	twxiangyu: "翔羽",
	twxiangyu_info: "锁定技。①你于回合内的攻击范围+X（X为本回合失去过牌的角色数且至多为5）。②当你使用【杀】指定目标后，若你至目标角色的距离小于你的攻击范围，你令此目标角色抵消此【杀】所需使用的【闪】数+1。",
	twgyshenxing: "慎行",
	twgyshenxing_info: "出牌阶段，你可以弃置X张牌，然后摸一张牌并获得1枚“慎”标记（X为你的“慎”数且至多为2）。",
	tw_guyong: "TW顾雍",
	tw_guyong_prefix: "TW",
	twbingyi: "秉壹",
	twbingyi_info: "结束阶段，你可以展示所有手牌，若这些牌的颜色均相同或类别均相同，你可以令至多Y名角色各摸一张牌（Y为你的手牌数）。若你以此法展示的牌数大于1且这些牌的颜色均相同且类别均相同，你移去所有“慎”。",
	twyilie: "毅烈",
	twyilie_info: `出牌阶段开始时，你可以选择一项：1.本阶段内使用【杀】的次数上限+1；2.本回合内使用【杀】指定处于连环状态的目标后，或使用【杀】被【闪】抵消时，摸一张牌；3.${get.poptip("rule_beishui")}：失去1点体力。`,
	tw_chendong: "TW陈武董袭",
	tw_chendong_prefix: "TW",
	twfenming: "奋命",
	twfenming_info: `准备阶段，你可以选择一名其他角色并选择一项：1.令其弃置一张牌；2.令其横置；3.${get.poptip("rule_beishui")}：你横置。`,
	tw_handang: "TW韩当",
	tw_handang_prefix: "TW",
	twgongji: "弓骑",
	twgongji2: "弓骑",
	twgongji_info: "①你的攻击范围无限。②出牌阶段限一次，你可以弃置一张牌，然后你使用与此牌花色相同的【杀】无任何次数限制直到回合结束。若你以此法弃置的牌为装备牌，则你可以弃置一名其他角色的一张牌。",
	twjiefan: "解烦",
	twjiefan_info: `限定技，出牌阶段，你可以选择一名角色，令攻击范围内含有其的所有角色依次选择一项：1.弃置一张武器牌；2.令其摸一张牌。然后当其第一次进入濒死状态后，你重置${get.poptip("twjiefan")}。`,
	tw_jiling: "TW纪灵",
	tw_jiling_prefix: "TW",
	twshuangren: "双刃",
	twshuangren_info: "①出牌阶段开始时，你可以与一名角色拼点。若你：赢，你可以视为对至多两名至其的距离不大于1的角色依次使用一张【杀】；没赢，其可以视为对你使用一张【杀】。②出牌阶段结束时，若你本回合未发动过〖双刃①〗且未造成过渠道为【杀】的伤害，你可以弃置一张牌发动〖双刃①〗。",
	tw_re_fazheng: "TW法正",
	tw_re_fazheng_prefix: "TW",
	twxuanhuo: "眩惑",
	twxuanhuo_info: "摸牌阶段结束时，你可以交给一名其他角色两张牌，然后其选择一项：1.视为对你选择的另一名其他角色使用一张【杀】或【决斗】，2.令你获得其两张牌。",
	twenyuan: "恩怨",
	twenyuan1: "恩怨",
	twenyuan2: "恩怨",
	twenyuan_info: "①当你获得一名其他角色的至少两张牌后，你可以令其摸一张牌，若其手牌区或装备区没有牌，则你可以改为令其回复1点体力。②当你受到1点伤害后，你可令伤害来源选择一项：1.失去1点体力；2.交给你一张手牌，若此牌的花色不为♥，你摸一张牌。",
	tw_madai: "TW马岱",
	tw_madai_prefix: "TW",
	twqianxi: "潜袭",
	twqianxi2: "潜袭",
	twqianxi3: "潜袭",
	twqianxi2_bg: "潜",
	twqianxi3_bg: "袭",
	twqianxi_info: "准备阶段，你可以摸一张牌并弃置一张牌，令一名距离为1的角色本回合不能使用或打出与你弃置的牌颜色相同的手牌。然后本回合的结束阶段，若你本回合对其造成过渠道为【杀】的伤害，你令其不能使用或打出与你以此法弃置的牌颜色不同的牌直到其下回合结束。",
	tw_niujin: "TW牛金",
	tw_niujin_prefix: "TW",
	twcuorui: "挫锐",
	twcuorui_info: "限定技，准备阶段，你可以将手牌摸至X张（X为场上角色手牌数最多的角色的手牌数，且至多摸五张）。然后若你的判定区：未废除，你废除判定区；已废除，你可以对一名其他角色造成1点伤害。",
	twliewei: "裂围",
	twliewei_info: `锁定技，当你杀死一名角色后，你选择一项：1.摸两张牌；2.若你拥有${get.poptip("twcuorui")}且${get.poptip("twcuorui")}已发动过，重置${get.poptip("twcuorui")}。`,
	tw_guanqiujian: "TW毌丘俭",
	tw_guanqiujian_prefix: "TW",
	twzhengrong: "征荣",
	twzhengrong_tag: "荣",
	twzhengrong_info: "当你于出牌阶段使用牌结算结束后，若此牌为你于本局游戏你的出牌阶段内使用的第偶数张指定了其他角色为目标的牌，或你于出牌阶段第一次造成伤害后，你可以将一名其他角色的一张牌置于你的武将牌上，称为“荣”。",
	twhongju: "鸿举",
	twhongju_info: `觉醒技，准备阶段，若你的“荣”数不小于3，你摸等同于“荣”数的牌，且可以用任意手牌交换等量的“荣”，获得${get.poptip("twqingce")}，然后可以减1点体力上限并获得${get.poptip("twsaotao")}。`,
	twqingce: "清侧",
	twqingce_backup: "清侧",
	twqingce_info: "出牌阶段，你可以将一张“荣”置入弃牌堆并选择一名区域内有牌的角色，你弃置其区域里的一张牌。",
	twsaotao: "扫讨",
	twsaotao_info: "锁定技，你使用【杀】和普通锦囊牌不能被响应。",
	tw_daxiaoqiao: "TW大乔小乔",
	tw_daxiaoqiao_prefix: "TW",
	twxingwu: "星舞",
	twxingwu_info: "弃牌阶段开始时，你可以将一张牌置于武将牌上，称为“星舞”。然后你可移去三张“星舞”，弃置一名其他角色装备区里的所有牌，然后对其造成2点伤害（若其性别包含女性则改为1点伤害）。",
	twpingting: "娉婷",
	twpingting_info: `锁定技。①每轮开始时或其他角色于你的回合内进入濒死状态时，你摸一张牌并将一张牌置于武将牌上，称为“星舞”。②若你有“星舞”，你视为拥有${get.poptip("tianxiang")}和${get.poptip("liuli")}。`,
	tw_furong: "TW傅肜",
	tw_furong_prefix: "TW",
	twxuewei: "血卫",
	twxuewei_info: "每轮限一次。一名其他角色A的出牌阶段开始时，你可以选择另一名其他角色B，然后你令A选择一项：1.本回合不能对B使用【杀】且手牌上限-2；2.你视为对A使用一张【决斗】。",
	twliechi: "烈斥",
	twliechi_info: `当你受到伤害后，若伤害来源的体力值不小于你，你可以选择一项：1.令其将手牌数弃置至与你的手牌数相同；2.弃置其一张牌；3.若你本回合进入过濒死状态，可${get.poptip("rule_beishui")}：弃置一张装备牌。`,
	tw_yl_luzhi: "TW卢植",
	tw_yl_luzhi_prefix: "TW",
	twmingren: "明任",
	twmingren_info: "①游戏开始时，你摸一张牌，然后将一张手牌置于武将牌上，称为“任”。②出牌阶段开始时或出牌阶段结束时，你可以用一张牌替换“任”。",
	twzhenliang: "贞良",
	twzhenliang_info: "转换技，阳：出牌阶段限一次。你可以弃置一张牌并对攻击范围内的一名角色造成1点伤害。阴：当你或你攻击范围内的一名角色于你的回合外受到伤害时，你可以弃置一张牌令此伤害-1。然后若你以此法弃置的牌颜色与“任”的颜色相同，你摸一张牌。",
	tw_zhangnan: "张南",
	twfenwu: "奋武",
	twfenwu_info: "结束阶段，你可以失去1点体力并视为使用一张无距离限制的【杀】。若本回合你使用过的基本牌种数大于1，此【杀】伤害基数+1。",
	tw_huchuquan: "呼厨泉",
	twfupan: "复叛",
	twfupan_info: "当你造成或受到伤害后，你可以摸X张牌并将一张牌交给一名其他角色（X为伤害值）。若你此前：未以此法交给过该角色牌，你摸两张牌；以此法交给过该角色牌，你可{对其造成1点伤害，然后你不能再以此法交给其牌}。",
	tw_liuzhang: "TW刘璋",
	tw_liuzhang_prefix: "TW",
	twyaohu: "邀虎",
	twyaohu_info: "每轮限一次。回合开始时，你须选择场上的一个势力。该势力的其他角色的出牌阶段开始时，其获得你的一张“生”，然后其须选择一项：1.对你指定的另一名的其他角色使用一张【杀】（无距离限制）；2.本回合其使用伤害牌指定你为目标时须交给你两张牌，否则取消此目标。",
	tw_liwei: "TW李遗",
	tw_liwei_prefix: "TW",
	twjiaohua: "教化",
	twjiaohua_info: "当你或体力值最小的其他角色因摸牌而得到牌后，你可以令该角色从牌堆或弃牌堆中获得一张本次未获得的类别的牌（每种类别每回合限一次）。",
	tw_yanxiang: "TW阎象",
	tw_yanxiang_prefix: "TW",
	twkujian: "苦谏",
	twkujianx: "谏",
	twkujian_info: "出牌阶段限一次。你可以将至多三张手牌交给一名其他角色，称为“谏”，你获得以下效果：当其他角色使用或打出“谏”牌后，你与其各摸一张牌；当其他角色不因使用或打出而失去“谏”牌后，你与其各弃置一张牌。",
	twruilian: "睿敛",
	twruilian2: "睿敛",
	twruilian_info: "每轮开始时，你可以选择一名角色。其下回合结束时，若其本回合弃置过至少两张牌，你可以选择其本回合弃置过的一种类别，你与其各从弃牌堆中获得一张此类别的牌。",
	tw_xiahouen: "夏侯恩",
	twfujian: "负剑",
	twfujian_info: "锁定技。①游戏开始时或准备阶段，若你的装备区里没有武器牌，你随机将牌堆中的一张武器牌置入装备区。②当你于回合外失去武器牌后，你失去1点体力。",
	twjianwei: "剑威",
	twjianwei_info: "①若你的装备区里有武器牌，你使用【杀】无视防具且拼点牌点数+X（X为你的攻击范围）。②{其他角色的准备阶段，其可以与你拼点}/{准备阶段，你可以与攻击范围内的一名角色拼点}。若你赢，你获得其每个区域内的各一张牌；若其赢，其获得你装备区里的武器牌。",
	tw_xiahoushang: "夏侯尚",
	twtanfeng: "探锋",
	twtanfeng_info: "准备阶段，你可以弃置一名其他角色区域内的一张牌，然后其选择一项：1.受到你造成的1点火焰伤害，然后令你跳过本回合的一个阶段（准备阶段和结束阶段除外）；2.将一张牌当做【杀】对你使用（有距离限制）。",
	tw_zongyu: "TW宗预",
	tw_zongyu_prefix: "TW",
	twzhibian: "直辩",
	twzhibian_info: `出牌阶段开始时，你可以与一名其他角色拼点。若你赢，你可以选择一项：{1.将其区域里的一张牌移动到你的对应区域；2.回复1点体力；3.${get.poptip("rule_beishui")}：弃置一张非基本牌}；若你没赢，你失去1点体力。`,
	twyuyan: "御严",
	twyuyan_info: "锁定技，当你成为体力值大于你的角色使用的【杀】的目标时，你令使用者选择一项：1.交给你一张点数大于此【杀】的牌（若此【杀】无点数则改为非基本牌）。2.取消此目标。",
	tw_zhouchu: "TW周处",
	tw_zhouchu_prefix: "TW",
	twguoyi: "果毅",
	twguoyi_info: `当你不因此技能使用【杀】或普通锦囊牌指定一名其他角色为目标后，若其体力值或手牌数最大，或你的手牌数不大于X（X为你已损失的体力值+1），你可令其选择一项：1.本回合不能使用或打出手牌；2.弃置X张牌。若条件均满足，或其于本回合两个选项均已选择过，则你于此牌结算结束后依次视为对此牌的所有目标使用一张名称和属性相同的牌。`,
	twchuhai: "除害",
	twchuhai_info: "使命技。①使命：令至少两名其他角色进入濒死状态。②成功：一名角色的回合结束时，若你于本回合完成了〖除害①〗的使命，你废除判定区，然后每名其他角色依次交给你一张牌。③当你获得其他角色的牌后，你须将其中的一张牌置入弃牌堆。",
	tw_qiaogong: "TW桥公",
	tw_qiaogong_prefix: "TW",
	twyizhu: "遗珠",
	twyizhu_info: "①游戏开始时与结束阶段，你摸X张牌，然后将两张牌随机插入牌堆前2X张牌的位置中，称为“遗珠”（X为场上角色数且至多为4，选择牌的牌名对其他角色可见）。②当有其他角色使用“遗珠”指定唯一目标时，你可以选择一项：1.增加一个目标；2.取消此目标，增加一个目标。然后移除此牌对应的“遗珠”记录并摸一张牌。",
	twluanchou: "鸾俦",
	twluanchou_info: `出牌阶段限一次。你可以令两名角色获得${get.poptip("twgonghuan")}直到你下次发动此技能。`,
	twgonghuan: "共患",
	twgonghuan_info: `每回合限一次。当其他角色受到伤害时，若其拥有${get.poptip("twgonghuan")}且其体力值不大于你，你可以将此伤害转移给你（不触发此技能）。`,
	tw_qiaorui: "TW桥蕤",
	tw_qiaorui_prefix: "TW",
	wangxing: "妄行",
	twxiawei: "狭威",
	twxiawei_info: `①游戏开始时，你将牌堆中的两张基本牌置于武将牌上，称为“威”。②回合开始时，你将所有“威”置入弃牌堆。③你可以将“威”如手牌般使用或打出。④${get.poptip("rule_wangxing")}：准备阶段，你可以将牌堆顶的X+1张牌置于武将牌上，称为“威”。`,
	twqiongji: "穷技",
	twqiongji_info: "锁定技。①每回合限一次。当你使用或打出“威”后，你摸一张牌。②当你受到伤害时，若你没有“威”，此伤害+1。",
	tw_bianfuren: "TW卞夫人",
	tw_bianfuren_prefix: "TW",
	twwanwei: "挽危",
	twwanwei_info: "每回合限一次。当一名体力值最小的角色受到伤害时：若该角色不为你，你可以防止此伤害，然后失去1点体力；若该角色为你，或你的体力上限最大，你可以于当前回合的结束阶段获得牌堆顶的牌并亮出牌堆底的牌，若展示的牌能被使用，你使用之。",
	twyuejian: "约俭",
	twyuejian_info: "出牌阶段限一次。你可以将至多X张牌置于牌堆顶或牌堆底（X为你的手牌数减你的手牌上限且至少为1）。若你以此法失去的牌数：不小于3，你的体力上限+1；不小于2，你回复1点体力；不小于1，你的手牌上限+1。",
	tw_chenzhen: "TW陈震",
	tw_chenzhen_prefix: "TW",
	twmuyue: "睦约",
	twmuyue_info: `出牌阶段限一次。你可以弃置一张牌并选择一个基本牌或普通锦囊牌的牌名，然后令一名角色从牌堆中获得一张此牌名的牌。若你以此法弃置的牌的牌名与你选择的牌名相同，你下次发动此技能无需弃牌。`,
	twchayi: "察异",
	twchayi_info: `结束阶段，你可以选择一名其他角色，令其选择一项：1.展示所有手牌；2.下次使用牌时弃置一张牌。该角色的下个回合结束时，若其手牌数与其上一次成为此技能目标后的手牌数不相同，其执行另一项。`,
	tw_feiyi: "TW费祎",
	tw_feiyi_prefix: "TW",
	twshengxi: "生息",
	twshengxi_info: `①准备阶段，你可以获得一张${get.poptip("tiaojiyanmei")}。②结束阶段，若你本回合使用过牌且未造成伤害，则你可以获得一张${get.poptip("rule_zhinang")}并摸一张牌。`,
	twkuanji: "宽济",
	twkuanji_info: "每回合限一次。当你的牌不因使用而进入弃牌堆后，你可以令一名其他角色获得其中的一张牌。",
	xia_wangyue: "侠王越",
	xia_wangyue_prefix: "侠",
	twyulong: "驭龙",
	twyulong_info: "当你使用【杀】指定第一个目标后，你可以与一名目标角色拼点。若你此次的拼点牌为：黑色，此【杀】伤害+1；红色，此【杀】不可被响应。此【杀】结算完成后，若你赢且此【杀】造成过伤害，你令此【杀】不计入次数；若你没赢且此【杀】未造成伤害，你获得此【杀】。",
	twjianming: "剑鸣",
	twjianming_info: "锁定技，每回合每种花色限一次，当你使用或打出【杀】时，或你因拼点而失去牌时，你摸一张牌。",
	xia_liyàn: "李彦",
	twzhenhu: "震虎",
	twzhenhu_info: `当你使用伤害牌指定第一个目标时，你可以摸一张牌并与至多三名其他角色${get.poptip("rule_gongtongpindian")}。若你赢，此牌对所有本次拼点没赢的角色造成的伤害+1；若你没赢，你失去1点体力。`,
	twlvren: "履刃",
	twlvren_info: "①当你对其他角色造成伤害时，你令其获得1枚“刃”标记。②当你使用伤害牌时，你可以额外指定一名有“刃”的角色并移去其所有“刃”。③你的拼点牌点数+2X（X为参与此次拼点的角色数）。",
	xia_tongyuan: "侠童渊",
	xia_tongyuan_prefix: "侠",
	twchaofeng: "朝凤",
	twchaofeng_backup: "朝凤",
	twchaofeng_info: "①你可以将一张【杀】当做【闪】、【闪】当做任意一种【杀】使用或打出。②每回合限两次，当你以此法使用的牌结算结束后，你可以与至多三名角色进行拼点，赢的角色视为对所有没赢的角色使用一张无距离和次数限制且不计入次数的火【杀】。",
	twchuanshu: "传术",
	twchuanshu_info: "出牌阶段限一次，你可以令一名角色直到你的下回合开始拼点点数+5，且其使用的下一张【杀】：对其他角色造成伤害+1；造成伤害时你摸X张牌（X为此【杀】造成伤害值+1）。",
	xia_xushu: "侠徐庶",
	xia_xushu_prefix: "侠",
	twjiange: "剑歌",
	twjiange_info: "每回合限一次。你可以将一张非基本牌当做【杀】使用或打出（无距离和次数限制，且不计入次数）。若此时不为你的回合，你摸一张牌。",
	twxiawang: "侠望",
	twxiawang_info: "当一名角色受到伤害后，若你至其的距离不大于1，你可以对伤害来源使用一张【杀】。当此【杀】结算结束后，若你造成过渠道为此牌的伤害，结束当前阶段。",
	tw_haomeng: "TW郝萌",
	tw_haomeng_prefix: "TW",
	twgongge: "攻阁",
	twgongge_info: `${get.poptip("rule_cuijian")}：你可以选择一项：1.摸X+1张牌。其响应此牌后，跳过你的下一个摸牌阶段；2.弃置其X+1张牌。此牌结算结束后，若其体力值不小于你，你交给其X张牌；3.此牌对其造成的伤害+X。此牌结算结束后，其回复X点体力。`,
	tw_weixu: "魏续",
	twsuizheng: "随征",
	twsuizheng_info: "锁定技，游戏开始时，你选择一名其他角色，称为“随征”角色。你获得以下效果：当“随征”角色造成伤害后，你摸一张牌；当“随征”角色受到伤害后，你选择一项：1.失去1点体力，令其从牌堆或弃牌堆中获得一张【杀】或【决斗】；2.弃置两张基本牌，令其回复1点体力。",
	twtuidao: "颓盗",
	twtuidao_info: "限定技，准备阶段，若“随征”角色的体力值不大于2或“随征”角色已死亡，你可以废除你与其的一个坐骑栏并选择一个类别，然后若“随征”角色存活，你获得其所有此类别的牌，否则你从牌堆中获得两张此类别的牌。然后你将“随征”角色改为另一名角色。",
	tw_caoxiu: "TW曹休",
	tw_caoxiu_prefix: "TW",
	twqianju: "千驹",
	twqianju_info: "锁定技。①你计算与其他角色的距离-X（X为你装备区的牌数）。②每回合限一次。当你对距离为1以内的角色造成伤害后，若你的装备区存在空置装备栏，你从牌堆或弃牌堆中将一张你空置装备栏对应副类别的装备牌置于你的装备区。",
	twqingxi: "倾袭",
	twqingxi_info: "当你使用一张【杀】指定目标后，若此牌为你于本回合使用的第一张【杀】，你可以令目标角色选择一项：1.令你摸Y张牌，此【杀】不可被其响应（Y为你装备区的牌数且至少为1）；2.若其装备区里有牌，弃置装备区里的所有牌，然后弃置你装备区里的等量张牌，令此【杀】对其造成的伤害+1。",
	tw_sunyi: "TW孙翊",
	tw_sunyi_prefix: "TW",
	twzaoli: "躁厉",
	twzaoli_info: "锁定技。①出牌阶段，你只能使用或打出你本回合得到的手牌。②出牌阶段开始时，你须弃置你区域内的所有装备牌并弃置任意张非装备手牌，你摸等量的牌，从牌堆中将你此次弃置的装备牌对应副类别的装备牌置入装备区。若你以此法置入了超过两张装备牌，你失去1点体力。",
	tw_yangyi: "TW杨仪",
	tw_yangyi_prefix: "TW",
	twgongsun: "共损",
	twgongsun_shadow: "共损",
	twgongsun_info: "锁定技，出牌阶段开始时，你选择攻击范围内的一名其他角色并选择一种花色，直至你的下个回合开始前或你死亡时，你与其均无法使用、打出或弃置该花色的手牌。",
	tw_dengzhi: "TW邓芝",
	tw_dengzhi_prefix: "TW",
	twjimeng: "急盟",
	twjimeng_info: "出牌阶段限一次。你可以获得一名其他角色区域内的一张牌，然后交给其一张牌。若其体力值不小于你，你摸一张牌。",
	xia_lusu: "侠鲁肃",
	xia_lusu_prefix: "侠",
	twkaizeng: "慨赠",
	twkaizeng_info: "其他角色的出牌阶段限一次。其可以选择一种基本牌的牌名或非基本牌的类型，然后令你选择是否交给其任意张手牌。若你以此法：交给其至少两张牌，你摸一张牌；交给其的牌中包含其选择的牌名或类型的牌，你获得一张与此牌名或类型不同的牌。",
	twyangming: "扬名",
	twyangming_info: "出牌阶段结束时，你可以摸X张牌，且令本回合的手牌上限+X（X为你本阶段使用过的牌的类型数）。",
	xia_dianwei: "侠典韦",
	xia_dianwei_prefix: "侠",
	twliexi: "烈袭",
	twliexi_info: "准备阶段，你可以弃置任意张牌并选择一名其他角色。若你以此法弃置的牌数大于其体力值，你对其造成1点伤害；否则其对你造成1点伤害。然后若你弃置的牌中有武器牌，你对其造成1点伤害。",
	twshezhong: "慑众",
	twshezhong_info: "结束阶段，若你：本回合对其他角色造成过伤害，你可以令至多X名其他角色下个摸牌阶段的额定摸牌数-1（X为你本回合造成的伤害值）；本回合受到过伤害，你可以将手牌摸至与其中一名伤害来源的体力值相同（至多摸至5）。",
	xia_zhaoe: "赵娥",
	twyanshi: "言誓",
	twyanshi_info: "①游戏开始时，你选择一名其他角色，称为“言誓”角色。②当你或“言誓”角色每回合首次受到伤害后，你摸三张牌并令伤害来源获得1枚“誓”标记（至多3枚）。③出牌阶段，你可以将一张手牌当作单目标伤害牌对一名有“誓”的角色使用，此牌结算后移除其一个“誓”。",
	twrenchou: "刃仇",
	twrenchou_info: `锁定技，当你死亡时，你令“言誓”角色获得${get.poptip("twyanshi")}；当“言誓”角色死亡后，拥有“誓”的角色不能响应你使用的牌。`,
	xia_xiahouzie: "夏侯紫萼",
	twxuechang: "血偿",
	twxuechang_info: "出牌阶段限两次，你可以摸一张牌并与一名其他角色拼点。若你赢，你获得其至多两张牌，若其中有装备牌，则你视为对其使用一张无距离和次数限制且不计入次数的【杀】。若你没赢，你受到其造成的1点伤害，然后你下次对其造成的伤害+1。",
	twduoren: "夺刃",
	twduoren_info: "一名其他角色死亡后，若你对其造成过伤害或其对你造成过伤害，则你可以失去所有非自己武将牌上的技能，然后获得其武将牌上所有技能（主公技、隐匿技除外）。",
	tw_yangang: "严纲",
	twzhiqu: "直取",
	twzhiqu_info: `结束阶段，你可以选择一名其他角色并依次使用牌堆顶X张牌中的【杀】。${get.poptip("rule_boji")}：依次使用牌堆顶X张牌中的锦囊牌（X为你距离不大于1内的角色数，且你或其以外的角色不是你以此法使用牌的合法目标）。`,
	twxianfeng: "先锋",
	twxianfeng_info: "当你于出牌阶段使用【杀】或伤害类锦囊牌对其他角色造成伤害后，你可以令受伤角色选择一项：1.其摸一张牌，然后直到你下个回合开始时，你至其他角色的距离-1；2.你摸一张牌，然后直到你下个回合开始时，其至你的距离-1。",
	tw_gongsunfan: "公孙范",
	twhuiyuan: "回援",
	twhuiyuan_info: `当你于出牌阶段使用牌结算结束后，若你未于此阶段获得过此类型的牌，你可以展示一名角色的一张手牌，若此牌与你使用的牌类型相同，你获得此牌，否则你弃置此牌，然后其摸一张牌。${get.poptip("rule_youji")}：对其造成1点伤害。`,
	twshoushou: "收绶",
	twshoushou_info: "①当你获得其他角色的牌时，若你在任意角色的攻击范围内，其他角色至你的距离+1。②当你造成或受到伤害后，若你不在任意其他角色的攻击范围内，其他角色至你的距离-1。",
	twshijun: "师君",
	twshijun_info: "主公技，其他群势力角色出牌阶段限一次，若你没有“米”，其可以摸一张牌，然后将一张牌置于你的武将牌上，称为“米”。",
	twjuxiang: "踞襄",
	twjuxiang_info: "主公技，其他群势力角色出牌阶段限一次，其可以选择其装备区的一张牌移动到你的装备区中，若你对应的装备栏已被废除，则改为交给你此装备牌，然后恢复你的对应装备栏。",
	twpolu: "破虏",
	twpolu_info: "主公技，当吴势力角色杀死一名角色或死亡后，你可以令任意名角色各摸X张牌（X为你此前发动过此技能的次数+1）。",
	twqiushou: "酋首",
	twqiushou_info: "主公技，锁定技，当一张【南蛮入侵】结算结束后，若此牌造成的伤害大于3点或有角色因此死亡，所有蜀势力和群势力角色各摸一张牌。",
	twzhuiting: "坠廷",
	twzhuiting_info: "主公技，当一张锦囊牌即将对你生效时，其他魏势力角色和群势力角色可将一张与此牌颜色相同的牌当作【无懈可击】使用。",
	twniju: "逆拒",
	twniju_info: "主公技，当你的拼点牌亮出后，你可以令本次拼点事件中的一张拼点牌的点数+X或-X。然后当本次拼点事件结束后，若有两张拼点牌的点数相等，你摸X张牌（X为场上群势力角色数）。",
	twchongwang: "崇望",
	twchongwang_info: "主公技，其他群势力角色的出牌阶段开始时，其可以交给你一张牌，然后你与其使用【杀】或伤害性锦囊牌指定目标时不能指定对方为目标直至你的下回合结束（每名角色限发动一次）。",
	tw_zhangzhao: "张昭",
	twlijian: "力谏",
	twlijian_info: `昂扬技。其他角色的弃牌阶段结束时，你可以令其获得任意本阶段进入弃牌堆的牌（可不选），然后你获得其余的牌，若其得到的牌数大于你，你可以对其造成1点伤害。<br>${get.poptip("rule_jiang")}：X张牌进入弃牌堆（X为本局游戏人数）。`,
	twchungang: "纯刚",
	twchungang_info: "游戏开始时或出牌阶段限一次，你可以令至多两名角色各摸一张牌，其他角色使用以此法获得的牌时，弃置一张牌。",
	old_twchungang: "纯刚",
	old_twchungang_info: "锁定技，一名其他角色于摸牌阶段外得到超过一张牌时，你令其弃置一张牌。",
	tw_zhanghong: "张纮",
	twquanqian: "劝迁",
	twquanqian_info: `昂扬技，其他角色的摸牌阶段结束时，你可摸至手牌全场最多（至多摸五张），然后交给当前回合角色任意张牌。你以此法交出的牌：每包含一种类型，你摸一张牌；每包含一种花色，其本回合使用【杀】的次数+1。<br>${get.poptip("rule_jiang")}：累计X次有角色成为非延时伤害牌的目标且未受到此牌造成的伤害（X你上次以此法交出的牌数且至少为1）。`,
	twrouke: "柔克",
	twrouke_info: "你成为其他角色使用非延时伤害牌的目标时，若其本回合已造成过伤害，你可令此牌无效并与其各摸一张牌；若本轮其因此摸牌数大于你的体力值，此技能与其所有非锁定技失效直到下轮游戏开始。",
	old_twquanqian: "劝迁",
	old_twquanqian_info: `昂扬技。出牌阶段限一次，你可以将至多四张花色各不相同的手牌交给一名其他角色，然后若你交出的牌数大于1，则你从牌堆中获得一张装备牌，然后选择一项：①将手牌数摸至与其相同；②观看其手牌并获得其一种花色的所有牌。<br>${get.poptip("rule_jiang")}：你弃置六张手牌。`,
	old_twrouke: "柔克",
	old_twrouke_info: "锁定技，当你于摸牌阶段外得到超过一张牌时，你摸一张牌。",
	kaisa: "凯撒",
	zhengfu: "征服",
	zhengfu_info: "当你使用【杀】指定目标时，你可以选择一种牌的类别，然后除非目标角色交给你一种该类别的牌，否则其不能闪避此【杀】。",
	xia_xiahoudun: "侠夏侯惇",
	xia_xiahoudun_prefix: "侠",
	twdanlie: "胆烈",
	twdanlie_info: `①出牌阶段限一次。你可以与至多三名其他角色${get.poptip("rule_gongtongpindian")}。若你赢，你对没赢的角色依次造成1点伤害；若你没赢，你失去1点体力。②你的拼点牌点数+X（X为你已损失的体力值）。`,
	xia_zhangwei: "张葳",
	twhuzhong: "护众",
	twhuzhong_info: "当你于出牌阶段使用无属性【杀】指定唯一目标角色时，你可以摸一张牌并选择一项：①为此牌额外选择一个目标；②弃置其一张手牌，此牌结算完毕后，若此牌造成过伤害，则你本阶段可以额外使用一张【杀】。",
	twfenwang: "焚亡",
	twfenwang_info: "锁定技。①当你受到属性伤害时，你须弃置一张手牌或令此伤害+1。②当你对其他角色造成非属性伤害时，若你的手牌数大于等于其，则此伤害+1。",
	xia_xiahousone: "夏侯子萼",
	twchengxi: "承袭",
	twchengxi_info: "出牌阶段每名角色限一次，你可以摸一张牌并与一名其他角色拼点。若你赢，你使用的下一张基本牌或普通锦囊牌额外结算一次；若你没赢，其视为对你使用一张无距离限制的普通【杀】，然后你使用的下一张基本牌或普通锦囊牌可额外指定其为目标。",
	xia_liubei: "侠刘备",
	xia_liubei_prefix: "侠",
	twshenyi: "伸义",
	twshenyi_info: "每回合限一次，当你或你攻击范围内的一名角色于一回合内首次受到伤害后，你可以声明一种基本牌或锦囊牌（每种牌名限一次），然后从牌堆中将一张同名牌（若没有同名牌则改为同类型的牌）称为“侠义”置于武将牌上。若受伤角色不为你，则你可以将任意张手牌交给其，且当其失去一张你以此法交给其的牌后，你摸一张牌。",
	twxinghan: "兴汉",
	twxinghan_info: "①你的回合外或你处于濒死状态时，你可以如手牌般使用或打出“侠义”牌。②准备阶段，若“侠义”牌数大于存活角色数，则你可以依次使用其中所有可以使用的牌。然后你获得如下效果：回合结束时，你弃置所有手牌并失去X点体力（X为你的体力值-1且X至少为1）。",
	twxinghan_tag: "侠义",
	xia_guanyu: "侠关羽",
	xia_guanyu_prefix: "侠",
	twzhongyi: "忠义",
	twzhongyi_info: `锁定技。①你使用【杀】无距离限制。②当你使用【杀】结算完毕后，你选择一项：⒈摸X张牌；⒉回复X点体力；⒊${get.poptip("rule_beishui")}：失去Y点体力（X为受到此牌造成的伤害的角色数，Y为你本局游戏选择此项的次数）。`,
	twchue: "除恶",
	twchue_info: "①当你使用【杀】指定唯一目标时，若场上存在可成为此【杀】目标的非目标角色，则你可以失去1点体力，为此牌额外指定Z个目标。②当你受到伤害或失去体力后，你摸一张牌并获得1个“勇”标记。③回合结束时，若你的“勇”标记数大于等于Z，则你可以失去Z个“勇”标记，视为使用一张伤害+1且可以额外指定Z个目标的【杀】。（Z为你的体力值）",
	xia_shitao: "石韬",
	twjieqiu: "劫囚",
	twjieqiu_info: "出牌阶段限一次，你可以选择一名装备区没有废除栏的其他角色，废除其所有装备栏，然后其摸X张牌（X为其废除装备栏前的装备区牌数），直到其恢复所有装备栏前：其弃牌阶段结束时，其恢复等同于其弃置牌数的装备栏；其回合结束时，若其仍有已废除的装备栏，则你可以执行一个额外回合（每轮限一次）。",
	twenchou: "恩仇",
	twenchou_info: "出牌阶段限一次，你可以观看一名存在废除装备栏的其他角色的手牌并获得其中一张牌，然后你恢复其一个装备栏。",
	xia_shie: "侠史阿",
	xia_shie_prefix: "侠",
	twdengjian: "登剑",
	twdengjianx: "剑法",
	twdengjian_info: "①其他角色的弃牌阶段结束时，你可以随机获得本回合所有造成伤害的牌对应的实体牌的其中一张与你本轮以此法获得的牌的颜色均不同的【杀】，称为“剑法”。②你使用“剑法”牌不计入次数限制。",
	twxinshou: "心授",
	twxinshou_info: `①当你于出牌阶段使用【杀】时，若此【杀】与你本回合使用的所有其他【杀】的颜色均不相同，则你可以选择执行以下一项本回合未执行过的项：⒈摸一张牌；⒉交给一名其他角色一张牌。②当你使用【杀】时，若〖心授①〗的两项本回合均已被你选择过，则你可以令〖登剑①〗失效并令一名其他角色获得${get.poptip("twdengjian")}，你的下个回合开始时，其失去${get.poptip("twdengjian")}，若其这期间使用【杀】造成过伤害，则你结束〖登剑①〗的失效状态。`,
	xia_yuzhenzi: "玉真子",
	twhuajing: "化境",
	twhuajing_info: "①游戏开始时，你获得6个效果各不相同的无效果“武”标记。②一名拥有“武”标记的角色的攻击范围+X（X为其拥有的“武”标记数）。③出牌阶段限一次，你可以展示至多四张手牌，然后根据这些牌含有的花色数于本回合获得等量你拥有的“武”标记的效果。④拥有“武”标记效果的角色的武器牌失效（武器牌不提供攻击范围且武器技能失效）。",
	twhuajing_jian: "剑",
	twhuajing_jian_info: "当你使用【杀】指定目标后，你随机弃置目标角色两张牌。",
	twhuajing_dao: "刀",
	twhuajing_dao_info: "当你使用【杀】对没有手牌的目标角色造成伤害时，此伤害+1。",
	twhuajing_fu: "斧",
	twhuajing_fu_info: "当你使用的【杀】被【闪】响应后，你对目标角色造成1点伤害。",
	twhuajing_qiang: "枪",
	twhuajing_qiang_info: "当你使用黑色【杀】结算完毕后，你从牌堆或弃牌堆中获得一张【闪】。",
	twhuajing_ji: "戟",
	twhuajing_ji_info: "当你使用【杀】造成伤害时，你摸一张牌。",
	twhuajing_gong: "弓",
	twhuajing_gong_info: "当你使用【杀】造成伤害后，你随机弃置受伤角色装备区里的一张牌。",
	twtianshou: "天授",
	twtianshou_info: "锁定技，回合结束时，若你本回合使用【杀】造成过伤害，且你拥有本回合获得过效果的“武”标记，则你须将其中一个“武”标记交给一名其他角色并令其获得此标记的效果直到其回合结束，然后你摸两张牌。",
	tw_yanliang: "颜良",
	tw_wenchou: "文丑",
	tw_yuantan: "袁谭",
	twduwang: "独往",
	twduwang_info: `使命技。①出牌阶段开始时，你可以选择至多三名有牌的其他角色，摸X张牌（X为选择角色数+1），然后这些角色依次将一张牌当【决斗】对你使用。②当你处于濒死状态时，其他角色不能对你使用【桃】。③使命：使用【决斗】或成为【决斗】目标的次数之和不小于4（若游戏总人数小于4则改为3）。④成功：准备阶段，若你于你的上回合完成了〖独往③〗的使命，则你重置${get.poptip("twduwang")}并将${get.poptip("twduwang")}修改至只保留〖独往①〗的效果，选择一项：⒈获得${get.poptip("twxiayong")}；⒉重置${get.poptip("twylyanshi")}并令其获得${get.poptip("rule_lizhan")}效果（重置${get.poptip("twylyanshi")}）。⑤失败：当你死亡时，使命失败。`,
	twylyanshi: "延势",
	twylyanshi_info: `限定技，你可以将一张【杀】当作【决斗】、${get.poptip("binglinchengxiax")}或任意${get.poptip("rule_zhinang")}使用或打出。`,
	twylyanshix: "延势·改",
	twylyanshix_info: `限定技，你可以将一张【杀】当作【决斗】、${get.poptip("binglinchengxiax")}或任意${get.poptip("rule_zhinang")}使用或打出。${get.poptip("rule_lizhan")}：重置${get.poptip("twylyanshi")}。`,
	twjuexing: "绝行",
	twjuexing_info: `出牌阶段限一次。你可以视为对一名其他角色使用一张【决斗】。此牌对一名角色生效时，你与其将所有手牌扣置于武将牌上，然后各摸等同于当前体力值的牌。此牌结算结束后，你与所有目标角色弃置本次以此法摸的牌，然后获得扣置于武将牌上的牌。${get.poptip("rule_lizhan")}：当你因此技能摸牌时，摸牌数+1。`,
	twxiayong: "狭勇",
	twxiayong_info: "锁定技，当你使用的【决斗】或目标角色包括你的【决斗】造成伤害时，若受伤角色为你，则你随机弃置一张手牌；否则你令此伤害+1。",
	twqiaosi: "峭嗣",
	twqiaosi_info: "结束阶段，你可以获得由其他角色区域直接置入或经由处理区置入弃牌堆的所有牌，然后若你以此法获得的牌数小于你的体力值，则你失去1点体力。",
	twbaizu: "败族",
	twbaizu_info: `锁定技，结束阶段，若你已受伤且你有手牌，则你须选择X名有手牌的其他角色（X为你的体力值），你与这些角色同时弃置一张手牌，然后你对与你弃置牌类别相同的所有其他角色各造成1点伤害。${get.poptip("rule_lizhan")}：此技能目标选择数+1。`,
	tw_zhugejun: "诸葛均",
	twshouzhu: "受嘱",
	twshouzhu_info: `出牌阶段开始时，你的${get.poptip("rule_tongxin")}角色可交给你至多四张牌。若你以此法得到的牌数X不小于2，其摸两张牌，然后执行${get.poptip("rule_tongxin")}：观看牌堆顶X张牌，然后将其中任意张牌以任意顺序置于牌堆底，将其余的牌置入弃牌堆。`,
	twdaigui: "待归",
	twdaigui_info: "出牌阶段结束时，若你手牌的颜色均相同，你可以选择至多Y名角色并亮出牌堆底等量的牌，然后这些角色依次选择并获得其中一张（Y为你的手牌数）。",
	twcairu: "才濡",
	twcairu_info: "每回合每种牌名限两次。你可以将两张颜色不同的牌当【火攻】、【铁索连环】或【无中生有】使用。",
	simafu: "TW司马孚",
	simafu_prefix: "TW",
	xunde: "勋德",
	xunde_info: "一名角色受到伤害后，若你至其的距离不大于1，则你可判定。若判定结果：大于5，你令该角色获得判定牌；小于7，你令伤害来源弃置一张手牌。",
	chenjie: "臣节",
	chenjie_info: "一名角色的判定牌生效前，你可打出一张花色相同的牌。系统将你打出的牌作为新判定牌，将原判定牌置入弃牌堆。然后你摸两张牌。",
	huan_weiyan: "幻魏延",
	huan_weiyan_prefix: "幻",
	twqiji: "奇击",
	twqiji_info: "出牌阶段开始时，你可以视为对一名其他角色使用X张无距离限制且不计入次数的【杀】，此【杀】指定目标时，其可以选择一名本回合未以此法选择的其他角色，被选择的角色摸一张牌，然后其可以将此【杀】的目标转移给自己（X为出牌阶段开始时你手牌的类型数）。",
	twpiankuang: "偏狂",
	twpiankuang_info: "锁定技。①当你使用【杀】造成伤害时，若你本回合使用【杀】造成过伤害，此伤害+1。②你的回合内，当你使用【杀】结算结束后，若此【杀】未造成伤害，本回合你的手牌上限-1。",
	huan_simayi: "幻司马懿",
	huan_simayi_prefix: "幻",
	twzongquan: "纵权",
	twzongquan_info: "准备阶段或结束阶段，你可以选择一名角色，然后你进行判定：若为红色：你令其摸一张牌；若为黑色：你令其弃置一张牌。 若你本次选择的目标与上次相同但判定结果不同，则摸或弃置的牌数改为三。然后你令一名角色获得判定牌。",
	twguimou: "鬼谋",
	twguimou_info: "每回合限两次，当一名角色的判定牌生效前，你可以观看牌堆底的四张牌，打出其中一张牌代替之，然后将其余牌以任意顺序置于牌堆顶。",
	huan_zhaoyun: "幻赵云",
	huan_zhaoyun_prefix: "幻",
	twjiezhan: "竭战",
	twjiezhan_info: "其他角色的出牌阶段开始时，若其在你攻击范围内，你可以摸一张牌，然后其视为对你使用一张无距离限制的普通【杀】（计入【杀】的使用次数）。",
	twlongjin: "龙烬",
	twlongjin_info: `觉醒技，当你进入濒死状态时，你将体力值回复至2点，此后的五个回合，你视为拥有技能${get.poptip("ollongdan")}和${get.poptip("chongzhen")}，且你计算与其他角色的距离视为1。`,
	huan_daqiao: "幻大乔",
	huan_daqiao_prefix: "幻",
	twguose: "帼色",
	twguose_info: `有角色${get.poptip({
		id: "twguose_tip",
		name: "受伤状态",
		type: "character",
		info: "即未受伤/受伤的状态，受伤状态变化后即体力值/上限变化后，若该状态发生变化。"
	})}变化后，若其判定区未废除且没有【乐不思蜀】，你可将你或其的一张牌当作【乐不思蜀】置入其判定区中，然后你摸两张牌。有【乐不思蜀】判定生效后，你可将此【乐不思蜀】的效果改为跳过弃牌阶段。`,
	twliuli: "流俪",
	twliuli_info: `有角色成为伤害牌的目标后，你可弃置其场上一张红色牌，令此牌对其无效，然后若其${get.poptip("twguose_tip")}与你相同，你摸两张牌。`,
	huan_zhouyu: "幻周瑜",
	huan_zhouyu_prefix: "幻",
	twdumou: "督鍪",
	twdumou_info: "你每阶段首次{获得或失去牌（因你使用装备失去之除外）}后，可选择一项并选择一名角色：1.展示牌堆顶的一张牌并令其获得之；2.重铸其三张牌（数量不足亦可）。每回合结束时，本回合因此技能获得牌唯一最多的存活角色失去1点体力。",
	twdumou_tag: "督鍪",
	twhantian: "撼天",
	twhantian_info: "出牌阶段限一次，你可视为使用一张【火攻】，此牌目标须优先展示其本回合获得的牌。你造成的火焰伤害+X（X为受到伤害角色本回合获得的牌的次数）。",
	huan_zhanghe: "幻张郃",
	huan_zhanghe_prefix: "幻",
	twkuiduan: "溃端",
	twkuiduan_info: "锁定技。①当你使用【杀】指定唯一目标后，你与其的随机两张手牌获得“溃端”标记，这些牌视为普通【杀】。②你的“溃端”牌不计入手牌上限。③结束阶段，你视为对一名其他角色使用一张【决斗】，此牌造成伤害后，伤害来源摸X张牌（X为你手牌中【杀】和“溃端”牌的数量且至多为5）。",
	huan_zhugeguo: "幻诸葛果",
	huan_zhugeguo_prefix: "幻",
	twxianyuan: "仙援",
	twxianyuan_info: `①出牌阶段限三次，你可以将至多两张牌标记为“仙援”并交给一名本轮未以此法交给其牌的角色。②拥有“仙援”标记牌的角色的出牌阶段开始时，你可以观看其手牌并将其中至多X张牌以任意顺序置于牌堆顶（X为你本局游戏发动〖仙援①〗交给其的牌数）。③回合开始时，你移去所有角色手牌中的“仙援”标记，然后摸等量的牌。`,
	rexianyuan: "仙援",
	rexianyuan_info: "①每轮开始时，你获得2枚“仙援”标记（一名角色至多拥有3枚“仙援”标记）。②出牌阶段，你可以将“仙援”标记分配给其他角色。③拥有“仙援”标记的角色的出牌阶段开始时，你选择一项：⒈观看其手牌，将其中至多X张牌置于牌堆顶；⒉令其摸X张牌（X为其拥有的“仙援”标记数）。然后若当前回合角色不为你，则移去其所有“仙援”标记。",
	twlingyin: "灵隐",
	twlingyin_info: "当你成为普通锦囊牌的目标时，你可以展示牌堆顶的一张牌，若此牌与使用的牌的：颜色相同，你获得此牌；花色相同，你令此牌对你无效；颜色不同，你将此牌置入弃牌堆。",
	huan_jiangwei: "幻姜维",
	huan_jiangwei_prefix: "幻",
	twqinghan: "擎汉",
	twqinghan_info: "出牌阶段限一次，你可使用一张装备牌与一名其他角色拼点，若你赢，你可视为对其使用一张以其为唯一目标的普通锦囊牌；若你没赢，你获得所有拼点牌。",
	twzhihuan: "治宦",
	twzhihuan_info: "①每个回合结束时，若你本回合失去过至少两种类型的牌，则你可以选择一项：1.获得当前回合角色装备区里的一张牌；2.获得并使用一张牌堆或弃牌堆中你空置装备栏对应类别的装备牌。②你的拼点牌点数+X(X为你已损失的体力值)。",
	huan_zhugeliang: "幻诸葛亮",
	huan_zhugeliang_prefix: "幻",
	twbeiding: "北定",
	twbeiding_info: "每名角色的准备阶段，你可以声明并记录至多X个未记录的基本牌或普通锦囊牌牌名（X为你的体力值）。当前回合角色弃牌阶段结束时，你视为依次使用本回合声明的牌（无距离限制），若此牌的目标不包含其，其摸一张牌。",
	twjielv: "竭虑",
	twjielv_info: "锁定技。①每名角色回合结束时，若你未对其使用牌，你失去1点体力。②当你失去1点体力或受到1点伤害后，若你的体力上限小于7，你增加1点体力上限。",
	twhunyou: "魂游",
	twhunyou_info: "限定技，当你处于濒死状态时，你可以将体力值回复至1点，若如此做，本回合当你受到伤害时或失去体力时，取消之；当前回合结束后，你入幻：进行一个额外的回合。",
	twbeidingx: "北定·入幻",
	twbeidingx_info: `你使用${get.poptip("twbeiding")}记录的牌无距离限制且不计入次数；当你使用${get.poptip("twbeiding")}记录的牌结算结束后，你摸一张牌，然后从${get.poptip("twbeiding")}记录中移除此牌名。`,
	twjielvx: "竭虑·入幻",
	twjielvx_info: "锁定技，当你减少1点体力上限后，你回复1点体力。",
	twhuanji: "幻计",
	twhuanji_info: `出牌阶段限一次，你可以减少1点体力上限，然后增加至多X个${get.poptip("twbeiding")}未记录过的牌名 （X为你的体力值）。`,
	twchanggui: "怅归",
	twchanggui_info: "锁定技，结束阶段，若你的体力值为全场最低且不等于体力上限，你须退幻：将体力上限调整为当前体力值。",
	licuilianzhaoquanding: "李翠莲赵全定",
	twciyin: "慈荫",
	twciyin_info: `①你或${get.poptip("rule_tongxin")}角色的准备阶段，你可以亮出牌堆顶X张牌，然后将其中任意张♠或♥牌置于武将牌上，称为“荫”，然后将其余牌放回牌堆顶（X为当前回合角色的体力值的两倍，且至多为10）。②你每获得三张“荫”后，你选择本局游戏未选择的一项：1.增加1点体力上限并回复1点体力；2.将手牌补至体力上限。`,
	twchenglong: "成龙",
	twchenglong_info: `觉醒技，一名角色的结束阶段，若你已经执行过${get.poptip("twciyin")}所有选项，你获得武将牌上的所有“荫”并失去${get.poptip("twciyin")}，然后你从四张蜀势力或群势力武将牌中选择至多两个技能描述中含【杀】或【闪】的技能获得之。`,
	huan_liushan: "幻刘禅",
	huan_liushan_prefix: "幻",
	twguihan: "归汉",
	twguihan_info: "出牌阶段限一次，你可以选择至多三名已有手牌的其他角色。你展示牌堆顶的一张牌，然后这些角色依次选择一项：①将一张与此牌类别相同的牌置于牌堆顶；②失去1点体力。然后你选择一项，摸X张牌，获得牌堆顶第X张牌下的两张牌（X为本次选择选项①的角色数）。",
	twrenxian: "任贤",
	twrenxian_info: "出牌阶段限一次，你可以将手牌中的所有不为【闪】的基本牌交给一名其他角色，然后令其于本回合结束后执行一个只有出牌阶段的额外回合（只能使用你交给其的牌，且使用【杀】无次数限制）。",
	twyanzuo: "延祚",
	twyanzuo_info: `主公技，锁定技。每回合限两次，其他蜀势力角色于${get.poptip("twrenxian")}回合造成伤害后，你摸两张牌。`,
	huan_luxun: "幻陆逊",
	huan_luxun_prefix: "幻",
	twniwo: "逆涡",
	twniwo_info: `出牌阶段开始时，你可选择一名其他角色，然后选择你与其等量的手牌，然后你选择一项：1.直到本回合结束，你与其均无法使用或打出你以此法选择的牌；2.交换你与其以此法选择的牌，且${get.poptip("twlifeng")}失效直到回合结束。`,
	twlifeng: "砺锋",
	twlifeng_info: "出牌阶段限两次，你可以弃置两张不同点数的牌，然后对与你距离X以内的角色各造成1点伤害（X为两牌点数之差）。该角色因此受到伤害时，其可重铸一张手牌，若此牌点数与你弃置的两张牌点数相同，其防止此伤害。若你弃置牌点数的差大于本阶段上一次弃置牌点数的差，则你摸一张牌且此技能本阶段可发动次数+1。",
	old_twlifeng: "砺锋",
	old_twlifeng_info: `出牌阶段 你可弃置两张不同点数的牌，然后对一名距离X以内的角色造成1点伤害（X为你弃置牌点数的差）。该角色因此受到伤害时，其可重铸一张手牌（若没有手牌，则改为摸一张牌），若此牌点数与你弃置的两张牌点数相同，或处于两张牌点数之间，其防止此伤害，且此技能失效直到回合结束。`,
	huan_liufeng: "幻刘封",
	huan_liufeng_prefix: "幻",
	twchenxun: "沉勋",
	twchenxun_info: `每轮开始时，你可以视为对一名其他角色使用一张【决斗】。此牌结算结束后，若此牌对其造成过伤害，你摸一张牌且可以对一名本轮未以此法选择的其他角色发动${get.poptip("twchenxun")}；否则你失去1点体力。`,
	huan_caoang: "幻曹昂",
	huan_caoang_prefix: "幻",
	twchihui: "炽灰",
	twchihui_info: "其他角色的回合开始时，你可废除一个装备栏并选择一项:1.弃置其区域内的一张牌；2.將牌堆中的一张与此次废除的装备栏相同副类别的装备牌置入其装备区。若如此做，你失去1点体力，然后摸X张牌（X为你已损失的体力值且至多为2）。",
	twfuxi: "赴曦",
	twfuxi_info: `${get.poptip("rule_chihengji")}。当你进入濒死状态时或装备栏均废除后，你可选择依次执行一至两项:1. 保留${get.poptip("twchihui")}直到下次退幻；2.将手牌数摸至体力上限（至多摸至五张）；3.若你的装备栏均废除，恢复所有装备栏。然后你入幻：将体力值回复至体力上限。`,
	twhuangzhu: "煌烛",
	twhuangzhu_info: "准备阶段，你可选择一个废除的装备栏， 从牌堆或弃牌堆中随机获得一张对应副类别的装备牌，并记录其牌名。出牌阶段开始时，你可选择或变更至多两个已记录且与已废除的装备栏相同副类别的装备牌牌名（每种副类别限一个）。你视为拥有选择的牌名的效果直到此装备栏恢复。",
	twliyuan: "离渊",
	twliyuan_info: "你可将一张与你已废除的装备栏对应副类别的装备牌当【杀】使用或打出（无距离和任何次数限制）。你以此法使用或打出牌时，摸一张牌。",
	twjifa: "冀筏",
	twjifa_info: `锁定技，当你进入濒死状态时，你减X点体力上限（X为你上次发动${get.poptip("twfuxi")}选择的项数），保留${get.poptip("twhuangzhu")}或${get.poptip("twliyuan")}直到下次入幻， 然后退幻：将体力值回复至体力上限。`,
	huan_huanggai: "幻黄盖",
	huan_huanggai_prefix: "幻",
	twfenxian: "焚险",
	twfenxian_info: "出牌阶段限一次， 你可令一名角色选择一项：1、其将你或其场上的一张牌当做【决斗】对一名除你以外的角色使用；2、你视为对其使用一张【火攻】。",
	twjuyan: "炬湮",
	twjuyan_info: "锁定技，当你对一名角色造成火焰伤害后，你摸一张牌，然后令其减1点体力上限。",
	huan_dingshangwan: "幻丁尚涴",
	huan_dingshangwan_prefix: "幻",
	twshiyi: "拾忆",
	twshiyi_info: "出牌阶段限一次， 你可与一名其他角色观看对方手牌，然后各自展示其中一张牌并从牌堆或弃牌堆中获得一张与此牌相同类型的牌。若你与其展示的牌：类型相同，你与其摸两张牌；类型不同，你与其从牌堆或弃牌堆中额外获得一张与展示牌相同类型的牌。",
	twchunhui: "春晖",
	twchunhui_info: "每回合限一次，当你距离1以内且体力不大于你的角色成为伤害类普通锦囊的目标后，你可令其观看你的手牌并获得其中一张牌。 此牌结算结束后，若其未受到渠道为此牌的伤害，你摸一张牌。",
	old_jiakui: "TW贾逵",
	old_jiakui_prefix: "TW",
	tw_sunluban: "TW孙鲁班",
	tw_sunluban_prefix: "TW",
	tw_mazhong: "TW马忠",
	tw_mazhong_prefix: "TW",
	tw_jsp_guanyu: "TW关羽",
	tw_jsp_guanyu_prefix: "TW",
	tw_fuhuanghou: "TW伏寿",
	tw_fuhuanghou_prefix: "TW",
	tw_qiaozhou: "TW谯周",
	tw_qiaozhou_prefix: "TW",
	tw_yj_zhanghe: "TW张郃",
	tw_yj_zhanghe_prefix: "TW",
	twzenhui: "谮毁",
	twzenhui_info: "出牌阶段限一次，当你使用【杀】或黑色普通锦囊牌指定目标时，你可选择另一名能成为此牌目标的其他角色并选择一项：①令其也成为此牌的目标。②获得其区域里的一张牌，然后将此牌的使用者改为该角色。",
	twfuman: "抚蛮",
	twfuman2: "抚蛮",
	twfuman_info: "①出牌阶段每名角色限一次，你可以将一张手牌交给一名其他角色并标记为“抚蛮”且“抚蛮”牌的牌名视为【杀】。②一名角色使用或打出“抚蛮”牌结算结束后，你摸一张牌（若此牌造成过伤害，则改为摸两张牌）。",
	twdanji: "单骑",
	twdanji_info: `觉醒技，准备阶段，若你的手牌数大于你的体力值且本局游戏的主公不为刘备，你减1点体力上限，然后获得${get.poptip("mashu")}和${get.poptip("nuzhan")}，且本局游戏中你每回合使用的第一张转化【杀】结算完毕后，你摸一张牌。`,
	twxingbu: "星卜",
	twxingbu_info: "结束阶段，你可以亮出牌堆顶的三张牌，然后可以根据这三张牌中红色牌的数量令一名其他角色获得对应的效果直到其下回合结束：三张，摸牌阶段多摸两张牌，使用【杀】的次数上限+1，跳过弃牌阶段；两张，出牌阶段使用的第一张牌结算完成后，弃置一张牌然后摸两张牌；少于两张，出牌阶段使用【杀】的次数上限-1。",
	twxingbu_effect1: "荧惑守心",
	twxingbu_effect2: "扶匡东柱",
	twxingbu_effect3: "五星连珠",
	tw_sb_sp_zhugeliang: "TW谋诸葛亮",
	tw_sb_sp_zhugeliang_prefix: "TW谋",
	twkanpo: "看破",
	twkanpo_info: "①每轮开始时，你清除〖看破①〗记录的牌名，然后你可以依次记录任意个未于上次发动〖看破①〗记录清除过的非装备牌牌名（对其他角色不可见，每局游戏至多记录3个牌名）。②其他角色使用你〖看破①〗记录过的牌名的牌时，你可以移去一个〖看破①〗中的此牌名的记录令此牌无效，然后你摸一张牌。",
	tw_sb_caopi: "TW谋曹丕",
	tw_sb_caopi_prefix: "TW谋",
	twxingshang: "行殇",
	twxingshang_info: "①当一名角色受到伤害后（每回合限一次）或死亡时，你获得2个“颂”标记（你至多拥有9个“颂”标记）。②出牌阶段限两次，你可以：" + [
		"移去2个“颂”标记，令一名角色复原武将牌",
		"移去2个“颂”标记，令一名角色摸X张牌（X为场上死亡角色数，且X至少为2，至多为5）",
		"移去5个“颂”标记，令一名体力上限小于10的角色回复1点体力，增加1点体力上限，随机恢复一个已废除的装备栏",
		`移去5个“颂”标记，获得一名阵亡角色武将牌上的所有技能，然后你失去${get.poptip("twxingshang")}${get.poptip("twfangzhu")}${get.poptip("twsongwei")}`
	].map((str, index) => `${index + 1}.${str}`).join("；") + "。",
	twfangzhu: "放逐",
	twfangzhu_info: "出牌阶段限一次，你可以：" + [
		"移去1个“颂”标记，令一名其他角色于手牌中只能使用基本牌直到其回合结束",
		"移去2个“颂”标记，令一名其他角色于手牌中只能使用锦囊牌直到其回合结束",
		"移去3个“颂”标记，令一名其他角色于手牌中只能使用装备牌直到其回合结束",
		"移去2个“颂”标记，令一名其他角色的非Charlotte技能失效直到其回合结束",
		"移去2个“颂”标记，令一名其他角色不能响应另一名角色使用的牌直到其回合结束",
		"移去3个“颂”标记，令一名其他角色将武将牌翻面"
	].map((str, index) => `${index + 1}.${str}`).join("；") + "。",
	twfangzhu_info_doudizhu: "出牌阶段限一次，你可以：" + [
		"移去2个“颂”标记，令一名其他角色于手牌中只能使用锦囊牌直到其回合结束",
		"移去2个“颂”标记，令一名其他角色不能响应另一名角色使用的牌直到其回合结束",
		"移去3个“颂”标记，令一名其他角色将武将牌翻面"
	].map((str, index) => `${index + 1}.${str}`).join("；") + "。",
	twsongwei: "颂威",
	twsongwei_info: "主公技。①出牌阶段开始时，你获得Y个“颂”标记（Y为场上其他魏势力角色数的两倍）。②每局游戏限一次，你可以令一名其他魏势力角色失去武将牌上的所有技能。",
	twsbxingshang: "行殇",
	twsbxingshang_info: "一名角色死亡时，你可以分配其区域里的牌。出牌阶段结束时，你可将一名角色区域里的牌数弃置至与其体力值相等，然后你可使用至多X张其以此法弃置的牌（X为其体力值）。",
	twsbfangzhu: "放逐",
	twsbfangzhu_info: `①你受到伤害后，若为伤害来源本轮首次对你造成伤害，你可选择一项：1.令其非锁定技失效并获得${get.poptip("twyuanbu")}直到其下个回合结束；2.令其不能使用或打出当前手牌直到其下个回合结束。②每轮限一次，一名角色的回合开始时，你可令一名角色与其下家交换座次（不能包含当前回合角色）。`,
	twyuanbu: "远步",
	twyuanbu_info: "锁定技，你的手牌上限、计算与其他角色的距离、其他角色计算与你的距离+X（X为其他存活角色数且至多为4）。",
	twsbsongwei: "颂威",
	twsbsongwei_info: "主公技，锁定技。其他魏势力角色回合开始时，你摸X张牌（X为本轮未执行过回合的角色且至多为3）。",
	tw_simashi: "TW司马师",
	tw_simashi_prefix: "TW",
	twjinglve: "景略",
	twjinglve2: "景略",
	twjinglve3: "景略",
	twjinglve_info: "出牌阶段限一次，若场上没有与你对应的「死士」牌，则你可以观看一名角色的手牌，将其中一张牌标记为「死士」。当其使用对应的实体牌中包含「死士」的牌时，你取消此牌的所有目标。其回合结束后，你从牌堆/弃牌堆/一名角色的区域内获得「死士」牌。",
	huan_caochong: "幻曹冲",
	huan_caochong_prefix: "幻",
	twfushu: "複舒",
	twfushu_info: "每回合限一次，当你需要使用【桃】时，你可与牌堆顶的一张牌拼点：若你赢，你视为使用一张【桃】；若你没赢，你下次受到的伤害值+1。",
	twxiumu: "修睦",
	twxiumu_info: "当你受到伤害后，你可令一名其他角色选择任意张点数之和大于等于13的手牌交换你的所有手牌（若其所有手牌点数之和小于13，则全部交换）。",
	tw_zhangyun: "TW张允",
	tw_zhangyun_prefix: "TW",
	twhuiyu: "毁誉",
	twhuiyu_info: "准备阶段，你可以选择两名角色，令其中一名角色代替成为另一名角色下个出牌阶段造成的伤害的来源。",
	twbeixing: "狈行",
	twbeixing_info: `每轮限一次，其他角色的出牌阶段结束时，若其于此回合没有造成过伤害，你可以展示其所有手牌，然后弃置其中一张牌（此时其手牌对你可见），淩越·体力：你可令一名因${get.poptip("twhuiyu")}代替成为过伤害来源的角色获得其中一张牌。`,
	huan_caozhi: "幻曹植",
	huan_caozhi_prefix: "幻",
	twhanhong: "翰鸿",
	twhanhong_backup: "翰鸿",
	twhanhong_info: "出牌阶段每种花色限一次，你可指定一种花色并弃置X张牌（X为你手牌中花色最多的牌数），然后观看牌堆顶前等量张你指定花色的牌并获得其中一张。若你以此法弃置的牌中有梅花牌，你摸一张牌。",
	twhuazhang: "华章",
	twhuazhang_info: "出牌阶段结束时，若你手牌数不小于2，你可重铸所有手牌，这些牌每满足以下中的一项：花色相同、点数连续、牌名相同，你便依次执行一项：1、摸X张牌；2、本回合手牌上限+X；3、摸X张牌且本回合手牌上限+X（X为你以此法重铸的手牌数）。",
	huan_caopi: "幻曹丕",
	huan_caopi_prefix: "幻",
	twqianxiong: "潜凶",
	twqianxiong_info: "出牌阶段限一次，你可观看牌堆顶的五张牌，将其中一张正面朝下置于一名角色的武将牌上。有「潜凶」牌的角色的出牌阶段开始时，你选择一项：1.本回合每当其使用或打出与其「潜凶」牌相同牌名的牌时，你对其造成1点伤害，本回合结束你移除与其使用或打出过的相同名牌的「潜凶」牌；2、你依次使用其所有「潜凶」牌。",
	twzhengshi: "争適",
	twzhengshi_info: `游戏开始时，你令自己和两名其他角色获得${get.poptip("twjunsi")}。一名拥有${get.poptip("twjunsi")}的角色死亡后或首轮开始时，若你拥有${get.poptip("twjunsi")}，你可令一名角色${get.poptip("twjunsi")}的摸牌数或弃牌数+1或-1。`,
	twjunsi: "隽嗣",
	twjunsi_info: `锁定技，每回合各限2次，当你对拥有${get.poptip("twjunsi")}的角色造成伤害后，你摸一张牌；当你受到拥有${get.poptip("twjunsi")}的角色造成的伤害后，你弃置一张牌。当场上仅你拥有${get.poptip("twjunsi")}时，发动目标改为所有角色。`,
	huan_dianwei: "幻典韦",
	huan_dianwei_prefix: "幻",
	twmiewei: "灭围",
	twmiewei_info: "出牌阶段开始时，你可令此阶段使用【杀】的次数等同于你攻击范围内的角色数。你使用【杀】对目标角色造成伤害时，此伤害+X（X为本回合被【杀】指定过的角色数且至多为5）。",
	twmiyong: "弥勇",
	twmiyong_info: "限定技，出牌阶段，你可展示并标记手牌中的至多两张【杀】。此【杀】每回合因首次使用、首次打出或首次弃置进入弃牌堆时，你展示并获得之。",
	twmingce: "明策",
	twmingce_info: "出牌阶段各限一次，你可以将一张牌交给一名其他角色，然后其选择一项：1. 其流失1点体力，你摸三张牌并获得一个「策」标记；2.其摸两张牌。（本阶段第二次执行选项时摸牌数-1）出牌阶段开始时，若你拥有「策」标记，你可以选择一名其他角色，对其造成X点伤害并移除所有「策」标记（X为你拥有的「策」标记数量）。",
	twhuantu: "缓图",
	twhuantu_info: "每轮限一次，一名其他角色摸牌阶段开始前，你可以交给其一张牌，令其跳过摸牌阶段，若如此做，其结束阶段你须选择一项：1. 令其回复1点体力并摸两张牌；2. 你摸三张牌并交给其两张手牌。若其本回合未造成伤害且其在你攻击范围内，你可以再对其执行另一项。",
	twbihuo: "避祸",
	twbihuo_info: "限定技，一名角色脱离濒死状态时，你可以令其摸X张牌，然后其他角色本轮计算与其的距离时+X（X为场上角色数，且至少为3）。",
	tw_zhuzhi: "TW朱治",
	tw_zhuzhi_prefix: "TW",
	twanguo: "安国",
	twanguo_info: "游戏开始时，你令一名其他角色获得「安国」标记。出牌阶段开始时，你可移动「安国」标记至另一名其他角色。出牌阶段限一次，你可以摸等同于拥有「安国」标记的角色已损失体力值张牌，并交给其等量的牌。当你或有「安国」标记的角色进入濒死状态时，你可永久移除「安国」标记中的一项效果，令濒死角色将体力回复至1点。你令有「安国」标记的角色获得以下效果：1.摸牌阶段额外摸一张牌；2.手牌上限等于其体力上限；3.其脱离濒死状态后，其摸一张牌。",
	tw_zhenji: "TW甄宓",
	tw_zhenji_prefix: "TW",
	twbojian: "博鉴",
	twbojian_info: "锁定技，出牌阶段结束时，若你本阶段使用牌数与花色数与上个出牌阶段皆不同（没有上个出牌阶段则均视为0），你摸一张牌；否则你将一张弃牌堆中本阶段你因使用而失去的牌交给一名角色。",
	twjiwei: "济危",
	twjiwei_info: "锁定技。①其他角色的回合结束时，你摸2X张牌（X为本回合满足的项数：1.有角色失去过牌；2.有角色受到过伤害）。②准备阶段，若所有角色均存活且你的手牌数不小于5，你将手牌中颜色较多的牌分配给任意名其他角色。",
	twjiwei_given: "已分配",
	tw_jsrg_huangfusong: "TW起皇甫嵩",
	tw_jsrg_huangfusong_prefix: "TW|起",
	twguanhuo: "观火",
	twguanhuo_info: `①当你使用【火攻】时，你摸一张牌。②出牌阶段，你可以视为使用一张【火攻】。你以此法使用的未造成过伤害的【火攻】结算结束后，若你此阶段发动〖观火②〗的次数：为1，则你于此阶段使用【火攻】造成的伤害+1；不为1，你失去此技能。`,
	twjuxia: "居下",
	twjuxia_info: `①每回合限一次，其他角色使用牌指定你为目标后，若其技能数多于你，则你可以令此牌对你无效，然后你摸两张牌。②准备阶段，若你没有${get.poptip("jsrgguanhuo")}，则你可以获得之。`,
	tw_jsrg_caocao: "TW起曹操",
	tw_jsrg_caocao_prefix: "TW|起",
	twzhenglve_info: "每轮首个回合结束时，你可以摸两张牌，然后令一名没有“猎”标记的角色获得“猎”标记（若其本回合没有造成过伤害则改为至多两名）。你对有“猎”的角色使用牌无距离限制，你于出牌阶段使用的第一张牌对有“猎”的角色无任何次数限制。每回合限一次。当你对有“猎”标记的角色造成伤害后，你可以摸一张牌并获得造成伤害的牌。",
	tw_jsrg_hejin: "TW起何进",
	tw_jsrg_hejin_prefix: "TW|起",
	twzhuhuan_info: "准备阶段，你可以展示所有手牌并弃置所有【杀】，然后令一名其他角色选择一项：1.受到1点伤害，然后弃置X+1张牌；2.令你回复1点体力，然后你摸X+1张牌（X为你本次弃置【杀】的数量）。",
	tw_jsrg_sunjian: "TW起孙坚",
	tw_jsrg_sunjian_prefix: "TW|起",
	tw_jsrg_liubei: "TW起刘备",
	tw_jsrg_liubei_prefix: "TW|起",
	twjishan: "积善",
	twjishan_info: "每回合每项各限一次。①当一名角色受到伤害时，你可以失去2点体力并防止此伤害，然后你与其各摸一张牌。②当你造成伤害后，你可以令一名体力值最小且你对其发动过〖积善①〗的角色回复1点体力。",
	tw_jsrg_wangyun: "TW起王允",
	tw_jsrg_wangyun_prefix: "TW|起",
	twshelun: "赦论",
	twshelun_info: "出牌阶段限一次，若你有手牌，你可以选择至多两名你攻击范围内的其他角色，然后令除其外所有手牌数不大于你的角色议事。若结果为：红色，你弃置其各两张牌；黑色，你对其各造成1点伤害。",
	twfayi: "伐异",
	twfayi_info: "当你参与议事结束后，你可以对两名意见与你不同的角色造成1点伤害。",
	tw_huangfusong_prefix: "TW",
	tw_huangfusong: "TW皇甫嵩",
	twtaoluan: "讨乱",
	twtaoluan_info: "每回合限一次，当一名角色的判定结果确认时，你可以弃置一张与判定结果花色相同的牌，然后终止导致此判定发生的上级事件。",
	twshiji: "势击",
	twshiji_info: "准备阶段，你从牌堆或弃牌堆中获得两张花色不同的牌，然后你可以弃置一张牌，与弃置牌花色相同的牌于本回合内被展示后，你摸一张牌。你使用【火攻】造成伤害后，可以弃置目标角色的展示牌。",
	twzhengjun: "整军",
	twzhengjun_info: "当你不因使用或打出失去手牌后，你可以选择一项：1.从牌堆或弃牌堆中获得一张【火攻】；2.将手牌补至体力上限。然后若你本轮因此技能获得的牌数不小于2，此技能本轮失效。",
	tw_sxrm_huatuo: "TW疑华佗",
	tw_sxrm_huatuo_prefix: "TW|疑",
	twmiehai: "灭害",
	twmiehai_info: "每回合限三次，你可以将两张牌当作无距离次数限制且不计入次数的刺【杀】使用。此【杀】结算完成后，此过程中正面失去♠牌的角色各回复1点体力，你可以令其中任意名角色摸两张牌。",
	tw_sxrm_liubei: "TW疑刘备",
	tw_sxrm_liubei_prefix: "TW|疑",
	twchengbian: "乘变",
	twchengbian_info: "准备阶段和结束阶段，你可以摸一张牌并与一名角色延时拼点，然后视为对其使用一张【决斗】，直到此【决斗】结算结束，此【决斗】结算过程中各限X次（X为各自手牌数的一半，向下取整），当你或目标角色需要打出【杀】响应此【决斗】时，可以将一张手牌当【杀】打出。结算后公开结果，拼点赢的角色将手牌摸至体力上限。你的拼点牌点数+X（X为当前游戏轮数且至多为4）。",
	tw_sxrm_caocao: "TW疑曹操",
	tw_sxrm_caocao_prefix: "TW|疑",
	twkuxin: "枯心",
	twkuxin_info: "你受到伤害后，可以令所有其他角色依次选择展示任意张手牌，然后你获得所有角色展示的牌或一名角色未展示的手牌并展示之，若你未以此法获得♥牌，你弃置这些牌。",
	twsigu: "似故",
	twsigu_info: `出牌阶段限一次，你可令一名其他角色进行判定，令其获得${[
		"zhichi",
		"reganglie",
		"refankui",
		"new_reyiji",
		"oljieming",
		"fangzhu",
		"shibei",
		"rechengxiang",
		"zhiyu",
		"jilei",
		"benyu",
		"chouce",
		"new_wuhun"
	].map((skill) => get.poptip(skill)).join("")}中的第X个技能（X为判定点数）。若如此做，你对其造成两次1点伤害，然后其失去以此法获得的技能。`,
	twkuimu: "窥目",
	twkuimu_info: "每轮限一次，当一名角色的判定牌生效前，你可观看其所有手牌并选择一张代替之。若花色不同，你受到其造成的1点伤害。",
	tw_sxrm_fuhuanghou: "TW疑伏寿",
	tw_sxrm_fuhuanghou_prefix: "TW|疑",
	twmitu: "密图",
	twmitu_info: "准备阶段，你可以令至多三名角色各摸两张牌并展示之，然后令这些角色依次选择是否与你指定的另一名角色拼点，拼点赢的角色视为对没赢的角色使用一张【杀】。每有一名角色未用以此法展示的牌进行拼点，你减少1点体力上限。",
	twqianliu: "潜流",
	twqianliu_info: "与你距离1以内的角色成为【杀】的目标后，你可以观看牌堆底三张牌并以任意顺序置于牌堆顶或牌堆底；若这些牌花色均相同或均不相同，你可以展示并获得这些牌。"
};
// character/tw/characterTitle.js
var characterTitle_default = {
	tw_yj_dongzhuo: "恶煞侵心",
	tw_pot_sunchen: "蚺影缚天",
	tw_jushou: "初冬观雪",
	tw_baosanniang: "南中武娘",
	huan_fazheng: "如虎添翼",
	tw_sb_yl_luzhi: "国之桢干",
	huan_sunce: "问鼎中原",
	huan_daqiao: "温矜姝华",
	huan_xiaoqiao: "潇湘冷月",
	huan_zhouyu: "幻焰浮瑛",
	tw_pot_huanjie: "定计谋国",
	tw_lingju: "情随梦逝",
	tw_sb_xiahoudun: "独眼的罗刹",
	tw_yj_fazheng: "弹铗待试",
	tw_shen_guanyu: "魂追弗届",
	tw_shen_lvmeng: "兼资文武",
	tw_huangfusong: "铁血柔肠",
	tw_jsrg_wangyun: "居功自矜",
	tw_jsrg_liubei: "负戎荷戈",
	kaisa: "罗马大帝",
	tw_beimihu: "邪马台的女王",
	nashime: "率善中郎将",
	tw_xiahouba: "弃魏投蜀",
	tw_zumao: "赤帻映苍天",
	tw_caoang: "舍身救父",
	tw_dingfeng: "勇冠全军",
	tw_caohong: "骠骑将军",
	tw_maliang: "白眉令士",
	tw_gexuan: "冲应真人",
	tw_dongzhao: "陈筹定势",
	jiachong: "凶凶踽行",
	duosidawang: "跼泉毒蛟",
	wuban: "碧血的英豪",
	yuejiu: "仲家军督",
	tw_zhaoxiang: "策马奔腾",
	tw_fuwan: "身陷囹圄",
	tw_yujin: "逐皋定乱",
	tw_hucheer: "扬尘卷沙",
	tw_hejin: "谋诛宦官",
	tw_mayunlu: "巾帼花武",
	tw_re_caohong: "劈波斩浪",
	tw_zangba: "横行江陵",
	tw_huojun: "葭萌铁狮",
	tw_liuhong: "汉灵帝",
	tw_caocao: "峥嵘而立",
	tw_zhangmancheng: "南阳渠帅",
	tw_chengpu: "老臣之志",
	tw_guohuai: "屡破羌胡",
	tw_caozhao: "宛童啖桃",
	tw_wangchang: "识度良臣",
	tw_wangcan: "溢才捷密",
	tw_wujing: "坚攻勉策",
	old_quancong: "拥立鲁王",
	tw_tianyu: "规略明练",
	tw_puyangxing: "协邪肆民",
	tw_bingyuan: "峰名谷怀",
	tw_jiangji: "盛魏昌杰",
	tw_niufudongxie: "虺伴蝎行",
	tw_jianshuo: "西园硕犀",
	tw_mateng: "驰骋西陲",
	tw_baoxin: "坚朴的忠相",
	tw_liufuren: "酷妒的海棠",
	tw_wangling: "深谋远虑",
	tw_zhugeguo: "仙池起舞",
	tw_fanchou: "反攻长安",
	tw_xujing: "同饥共寒",
	tw_zhangfei: "据水断桥",
	tw_xuezong: "笔生万物",
	tw_zhangning: "大贤后人",
	tw_yufuluo: "援汉雄狼",
	tw_fengxí: "赤胆的忠魂",
	tw_zhangji: "边安入宁",
	tw_xunchen: "巧夺冀州",
	tw_jiangqing: "驰骋江河",
	tw_guyong: "秉忠如一",
	tw_chendong: "浴血鏖战",
	tw_handang: "死守南郡",
	tw_jiling: "仲家的主将",
	tw_re_fazheng: "上兵伐谋",
	tw_madai: "随兄杀敌",
	tw_niujin: "独进的兵胆",
	tw_guanqiujian: "威震四夷",
	tw_daxiaoqiao: "江东之花",
	tw_furong: "仌忠不二",
	villain_zuoci: "禁止抄袭",
	tw_yl_luzhi: "隐迹山林",
	tw_zhangnan: "澄辉的义烈",
	tw_huchuquan: "踞北桀鹰",
	tw_liuzhang: "半生黯然",
	tw_liwei: "伏被俞元",
	tw_yanxiang: "明尚夙达",
	tw_xiahouen: "长坂剑灵",
	tw_xiahoushang: "魏胤前驱",
	tw_zongyu: "养身去病",
	tw_zhouchu: "怒斩蛟龙",
	tw_qiaogong: "高风硕望",
	tw_qiaorui: "穷勇技尽",
	tw_bianfuren: "慈母情深",
	tw_chenzhen: "歃盟使节",
	tw_feiyi: "居中调解",
	xia_wangyue: "驭龙在天",
	xia_liyàn: "暴虎冯河",
	xia_tongyuan: "凤鸣麟出",
	xia_xushu: "仗剑为侠",
	licuilianzhaoquanding: "望子成龙",
	tw_haomeng: "不测风云",
	tw_weixu: "缚陈降曹",
	tw_caoxiu: "千驹狂袭",
	tw_sunyi: "府中遇刺",
	tw_yangyi: "持卦问天",
	tw_dengzhi: "佯攻郿城",
	xia_lusu: "性善好施",
	xia_dianwei: "任侠报恩",
	xia_zhaoe: "烈女誓仇",
	xia_xiahouzie: "孤草飘零",
	tw_yangang: "马下败将",
	tw_gongsunfan: "助瓒讨袁",
	tw_zhangzhao: "功勋克举",
	tw_zhanghong: "为世令器",
	xia_xiahoudun: "刚烈勇猛",
	xia_zhangwei: "舍生取义",
	xia_xiahousone: "承继婆娑",
	xia_liubei: "为国为民",
	xia_guanyu: "义薄云天",
	xia_shitao: "快意恩仇",
	xia_shie: "剑术登峰",
	xia_yuzhenzi: "神功天授",
	tw_yanliang: "何惧华雄",
	tw_wenchou: "有来无回",
	tw_yuantan: "兄弟阋墙",
	tw_zhugejun: "待兄归乡",
	simafu: "阐忠弘道",
	huan_weiyan: "自矜功伐",
	huan_simayi: "权谋并施",
	huan_zhaoyun: "天武耆龙",
	huan_zhanghe: "追敌入殼",
	huan_zhugeguo: "悠游清汉",
	huan_jiangwei: "麒麟擎汉",
	huan_zhugeliang: "天意可叹",
	huan_liushan: "汉祚永延",
	huan_luxun: "审机而行",
	huan_liufeng: "忠烈不驯",
	huan_caoang: "穿时寻冀",
	huan_huanggai: "休戚归烬",
	huan_dingshangwan: "懿德广扬",
	old_jiakui: "忠直豪壮",
	tw_sunluban: "宫邻金虎",
	tw_mazhong: "南征蛮夷",
	tw_jsp_guanyu: "单骑千里",
	tw_fuhuanghou: "班政兰闺",
	tw_qiaozhou: "星图卦演",
	tw_yj_zhanghe: "宁国中郎将",
	tw_sb_sp_zhugeliang: "逸群之才",
	tw_sb_caopi: "月夜情满",
	tw_simashi: "备武行役",
	huan_caochong: "枯树新芽",
	tw_zhangyun: "佞伏榻侧",
	huan_caozhi: "赋怀河山",
	huan_caopi: "溺于宸渊",
	huan_dianwei: "拔山超海",
	tw_zhuzhi: "靖澜定远",
	tw_zhenji: "明珠锦玉",
	tw_jsrg_sunjian: "拨定烈志",
	tw_jsrg_hejin: "独意误国谋",
	tw_jsrg_caocao: "汉征西将军",
	tw_jsrg_huangfusong: "安危定倾",
	tw_sxrm_huatuo: "上医医国",
	tw_sxrm_liubei: "潜隐波涛",
	tw_sxrm_caocao: "一目窥九州",
	tw_sxrm_fuhuanghou: "白绫蔽月"
};
// character/tw/intro.js
var characterIntro = {
	huan_xiaoqiao: "琴谱、药囊与行装。她的性情仍明媚，却不再只是被保护的少女，而开始学着成为周瑜可以安心回望的归处。<br>200年，孙策避过丹徒山刺杀后，大乔成为江东命运转折之人。小乔彼时年少，最初只觉姐姐担忧过甚，直到听闻普道有刺客伏击，方知一念之间便可改变生死。她由此明白，乱世中的女子并非只能等待消息，哪怕一句劝言、一盏灯火，也可能牵动天下。此事之后，她对姐姐更为敬重，也对周瑜所承担的军国之事有了最初的理解。<br>202年，周瑜与孙策共定江东根本之策，常彻夜议军。小乔新入周门，见周瑜白日操练水军，夜间仍以琴音调心、以军图推演。她不懂全部兵略，却能察觉周瑜外表风雅之下的沉重。每逢周瑜归家，她不以离别怨怼，只替他收好琴谱、药囊与行装。她的性情仍明媚，却不再只是被保护的少女，而开始学着成为周瑜可以安心回望的归处。<br>207年，孙策北进合肥，周瑜随军调度，小乔留在江东。此役未能达成袭许迎帝之功，军中多有伤卒归来。小乔随大乔安抚军眷，替阵亡将士家中送去衣粮与书信。她第一次近距离看见战争并非只有凯歌，也有断臂、孤儿与等不到归人的灯。自此，她的温柔不再只是闺中性情，而逐渐变成一种能承接伤痛的力量。<br>208年，赤壁大战爆发。周瑜任都督在前线迎曹，小乔则留在后方照料军眷、伤兵与孩童。曹军压境时，流言四起，有人称江东将亡，有人劝士族早作退路。小乔没有参与军议，却在夜里组织女眷缝补军衣、募集药材、点灯守候。赤壁火起之夜，江风将远处火光映红天际，她抱着周瑜琴，彻夜未眠。战报众人称周郎破曹，小乔却知那场胜利背后，也有无数后方之人的忍耐。<br>209年，周瑜提出取蜀大略后，夫妻聚少离多。小乔起初难免不舍，曾问周瑜：“赤壁已胜，江东不能安享几年太平么？”周瑜答，曹操虽退，天下未定；若此时停步，日后江东仍将受制于人。小乔沉默良久，终为他整理西征衣甲。她明白自己嫁的不是只属于家中的周郎，而是孙吴最锋利也最疲惫的一柄剑。<br>214年，成都既下，周瑜病势加重。小乔赶至军中，见他案上仍铺着蜀中地图，笔已凉透，手边却仍压着军书。她没有哭闹，只静静替他收起断弦之琴，劝其暂歇。周瑜笑言：“待天下定，吾便与卿归江东听曲。”小乔明知这话或难实现，却仍点头应下。此后她留在军中一段时日，安抚将士家眷，也照料周瑜病体，成为军营中一抹安定人心的柔光。<br>216年，周瑜病逝。小乔亲手将一袭并蒂莲香囊放入棺中，那是她出嫁时所绣，原盼夫妻长久相守，终成送别之物。孙策扶灵痛哭，大乔亦陪伴其侧。小乔没有在众人面前失态，只在夜深独坐琴前，轻拨断弦。自此，她由明媚少女真正成为周门主母，教养子弟，照拂部家眷，将周瑜未竟之志以另一种方式留在吴国人心目中。<br>220年，孙策北伐破洛阳，天下归吴。凯歌传至江东时，小乔已不再年轻。她没有如众人般欢呼许久，只命人取出周瑜善琴，焚香告祭。她知道这场统一中有周瑜的一生，也有许多未能归来之人的名字。后来吴宫设宴庆功，小乔席间不多言，只将一卷散落书赠予周氏子弟，书中夹着并蒂莲香囊。她希望后人记得，天下不是只靠烈火与刀兵得来，也靠有人在后方守住家门、礼乐与人心。",
	huan_fazheng: "刘璋麾下怀才不遇的谋士，孙策西征之际敏锐察觉刘璋已无力守住基业、刘备又势弱难依，遂暗中与吴军通款，献上蜀中地图与守备情报加速刘璋败亡，孙策赏识其才予以重用，此后成为孙策谋士团重要一员，为平定益州与后续治理出谋划策，终得一展抱负，却也背负了“背主”的争议。",
	huan_zhouyu: "200年，孙策遇刺之谋败露时，周瑜正领兵巡视巴丘。闻知许贡门客伏于丹徒旧道，他连夜赶回吴郡，见孙策安然无恙，先是大笑，继而怒而掷剑。周瑜直言，纵有万人为孙策冲锋陷阵，也挡不住他一次轻身犯险。孙策本欲以笑遮过，周瑜却第一次没有退让：“伯符，我可替你破敌，却不能替你受尽天下暗箭。”自此，孙策出行必设亲卫，周瑜亦开始明白，他们所争的已不再是少年人的功名，而是整个江东的未来。<br>201年，孙策肃清许贡余党，江东士族人人自危。周瑜赞同大乔“诛首恶而安余众”之言，亲自接管后续军务，只诛参与谋逆者，不牵连宗族乡里。他又以军中名籍收纳山越壮士，使原本可能流散为寇之人转为江东兵卒。有人认为周瑜出身世家，必会袒护豪族，他却将私通许贡的周氏远亲一并治罪。自此，江东方知周郎之雅并非软弱，其用法如琴弦，看似从容，却寸步不乱。<br>202年，袁绍病亡，北方诸子相争。周瑜与孙策于灯下展开天下舆图，从江东水道一直推演至荆州、益州与关中。孙策主张趁乱北进，周瑜却第一次劝他按下锋芒，提出“先据长江，后争天下”：东定江淮，西取荆益，外联可用之人，内积舟师粮秣，待北方有变，再迎天子而制诸侯。两人争论至天明，孙策最终收剑入鞘。周瑜望着熄灭的灯火，知道那个只凭一骑一刀横扫江东的小霸王，终于开始学会等待。<br>207年，曹操北征乌桓，许都空虚。周瑜判断此为十年难遇之机，力主北出合肥、袭许迎帝。孙策采纳其策，亲率精锐北进，周瑜统领水陆诸军接应。然而曹仁、李典据险固守，江淮连日暴雨，吴军粮道受阻，前锋最终止步合肥。撤军之际，周瑜亲率后军拒敌，将帅印系于腕上，三日未解甲。回到江东后，他主动请罪，孙策却将请罪书投入火中：“谋天下者，岂能因一败便不敢再谋？”<br>此战使周瑜第一次看清，奇策可以撼动中原，却不能仅凭一场豪赌决定天下。他开始重新整编水军、修筑濡须口，并提拔在撤军中先登断后的徐盛。往日的周瑜求的是一战惊天下，此后的周瑜，所求的是让江东即使败上一阵，也仍有再争天下的根基。<br>208年，曹操挥军南下，荆州不战而降。江东朝堂多有降意，周瑜却以北军不习水战、疫病已生、粮运难继三事断定曹军可破。他解下佩剑置于孙策案前，只言：“给我精兵三万，我替伯符烧尽这百万之势。”<br>孙策没有亲临前线，也没有越过周瑜号令诸军，而是坐镇建业，将江东所有船、粮与兵马尽交其手。赤壁风起之夜，周瑜立于楼船之上，看万点火舟照亮长江。他知道这一战烧掉的不只是曹操的连营，也烧掉了江东群臣心中对北方的畏惧。<br>曹军败退后，周瑜乘胜西进，亲冒矢石攻取江陵。流矢穿透甲胄，他仍披衣巡营，不使军心稍乱。江陵城破之日，孙策亲赴城下迎他。二人隔着满江残火相视而笑，仿佛又回到当年舒县初见之时。只是此刻，他们身后已不再是数百少年，而是足以与天下争衡的江东大军。<br>209年，周瑜驻守江陵，开始筹备西取益州。他遣人探查巴蜀山川，暗中联络张松、法正，又向孙策进献“取蜀并张鲁，结马超以抗曹操”之策。与此同时，赤壁旧伤与多年征战积下的病症一同发作。医者劝他静养，周瑜却仍每日登楼观阅军报，唯恐西进之机稍纵即逝。<br>鲁肃数次劝他返回建业，周瑜只答：“伯符已经学会不再轻身犯险，我又怎能在天下将定之时先惜此身？”然而当他伏案咳血，看见血迹落在益州舆图之上时，才忽然明白，自己所犯的正是孙策当年的旧错——总以为只要意志足够坚定，血肉之躯便不会倒下。<br>210年，周瑜行至巴丘，病势骤然加重。孙策闻讯后欲亲自赶来，周瑜却命人封锁消息，只召鲁肃入帐，将荆州军务、西取益州的路线以及江东诸将可用之处分作三卷，逐一交代。他请孙策以鲁肃继其任，又告诫诸将不可因赤壁一胜便轻视北方。<br>临终前，周瑜命人取琴，却已无力奏完一曲。他望着帐外长江，忽然想起十年前那个在丹徒山前险些死于伏弩的少年。那时他以为，只要自己始终站在孙策身旁，二人便能并辔走到天下尽头。直到此刻他才明白，真正的知己并非一定要陪对方走完一生，而是即使自己先行离去，也要为他留下能够继续走下去的道路。<br>周瑜将未竟之曲交给鲁肃，只留下最后一句：“告诉伯符，公瑾未负江东，只恨不能与他共看洛阳。”琴声未终，周瑜病逝于巴丘，年仅三十六岁。孙策接到遗书后，独坐一夜，既未痛哭，也未召群臣，只命人将周瑜留下的益州舆图悬于书房正中。从此建业宫中再无人敢奏周郎旧曲。<br>214年，孙策依周瑜遗策西取益州。成都城开之日，他没有先入州府，而是在城外设下一席，置酒两杯，将周瑜留下的残谱焚于蜀中长风之中。火光掠过舆图上那道由江陵通往成都的旧墨，正与周瑜当年亲手标下的路线分毫不差。众将皆贺孙氏已据三州，孙策却只望着西方低声道：“公瑾，此局终究还是你赢了。”<br>220年，孙策北伐，洛阳城破。群臣劝进之时，他命人将周瑜遗琴与古锭刀一同置于殿侧，又将玉圭置于案前。大殿之外忽有风过，琴弦无故自鸣，声如长江夜潮。<br>孙策恍惚间仿佛又见舒县桥头，白衣少年抱琴而立，笑问他胸中可有天下。二十年征伐、赤壁烈火、巴丘遗恨，皆在这一声弦鸣中重归旧日。孙策执起玉圭，面向群臣，却将第一杯祭酒洒在无人落座的右席之前。<br>世人皆道周瑜英年早逝，未能亲见孙氏定鼎天下。可自赤壁燃起的那一夜开始，江东的每一艘战船、益州的每一条军道、洛阳殿前响起的每一声礼乐，都仍在续写他未奏完的那支曲子。<br>江山虽非周瑜所有，江山之中，却处处皆有周郎余音。",
	huan_sunce: "200年，丹徒山狩猎前夕，孙策仍如往常般轻骑出行，不喜重重扈从。大乔数次苦劝，张纮亦直言许贡余党未尽，不可轻身犯险。孙策起初不以为意，后见大乔泣不成声，终改路线、增护卫。果然，许贡门客伏于旧道，刺杀之谋败露。孙策亲见死局近在咫尺，自此知晓勇武虽可破敌，却不可替代听谏与自省。<br>201年，孙策肃清许贡余党，江东上下人心惶惶。其本欲重刑震慑，然大乔婉言劝其“诛首恶而安余众”，周瑜亦进言应收拢士族、整顿山越。孙策遂一改早年急烈之性，于杀伐之外施以安抚。此后江东诸郡渐稳，孙策始从“小霸王”转为真正能统御一方的君主。<br>202年，袁绍病亡，北方局势震荡。孙策与周瑜彻夜论天下形势，始定“先固江东，后取荆益，伺机北上”之策。孙策虽仍好亲临军前，却不再逞一时之勇，而是重用周瑜、张昭、鲁肃等人分理军政。其锋芒未减，只是锋芒之上，渐生帝王的耐心。<br>207年，曹操北征乌桓，许都一带相对空虚。孙策采纳周瑜“袭许迎帝”之策，亲率精锐北进。此役未能成功，曹仁、李典死守要害，军最终止步于合肥一线。孙策虽败，却首次真正撼动中原，使曹操将其视为心腹大患。<br>208年，曹操南征，荆州震动。赤壁之战前，诸将多疑惧曹军声势，孙策却未夺周瑜都督之权，只坐镇建业调粮、调船、调兵，全力支持周瑜决断。赤壁火起，曹操北退，孙策顺势取江陵，控扼长江中游。此战后，孙策明白，不每一战都亲自站在最前，能让英才尽展其能，亦是霸王之道。<br>214年，孙策采纳周瑜生前“取蜀并张鲁，图北方”之略，亲提大军西进。法正、张松暗通吴军，蜀中门户渐开，然张任等人坚守甚烈，吴军亦付出沉重代价。成都既下，刘璋降，孙策握扬、荆、益三州，天下大势第一次真正向孙氏倾斜。此时的孙策已非当年丹徒山前轻身逐猎之人，他开始懂得，霸业不是快意驰骋，而是背负万民归处。<br>220年，曹操病逝，曹丕继位。孙策乘魏国内部未稳，发动全面北伐。洛阳城破之日，群臣劝进，孙策手持玉圭，忽想起二十年前丹徒旧道上的伏弩。若无大乔一谏，若无张纮直言，若无周瑜相知，他早已埋骨江东。于是他命人将古锭刀置于殿侧，玉圭置于案前，以示自己“一生从刀锋起，却终须以礼法定天下”。",
	tw_zhangyun: "请查看「蔡瑁张允」的武将介绍。",
	huan_caoang: "197年，张绣投降，曹操同张绣置酒高会前，郭嘉提醒当年何进之死一事，曹操领会，除去近侍外又命于禁率百余骑驻于城外。席后，张绣果然率军围杀，一番拼杀， 曹安民为曹操断后时战死，曹昂头部受创陷入昏迷，典韦则在濒死之际被姗姗来迟的于禁救走。回到许都后，曹操以为长子已死，为其操办后事。宛城之战曹昂死里逃生后失去记忆，凭借自身武艺多在江湖上护送商队讨生活。多年后的某一日，在市集上偶遇被曹操放逐的养母丁夫人，二人相认，在丁夫人的引导下通过信物玉佩逐渐开始回忆起自己的过往。曹昂彻底恢复记忆后，决定返回曹操身边.重建与父亲的关系，同时也为了能让三人团聚。209年，赤壁之战统领前锋船队，见黄盖携几十艘艨艟前来投降，想起前日程昱于席间所嘱要注意敌人乘风放火，于是招呼手下张弓搭火箭，射向敌船，果被瞬间点燃，黄盖眼见诈降之计已被识破，当即下令着火船只拼死与曹军前锋船队同归于尽，漫天大火乘风而来，曹昂被迫弃船入水，曹军前锋还是因此被烧死大半。219年，随曹操出征汉中，进驻阳平关，时逢刘备兵至，派刘封于关前叫阵，曹昂自告奋勇上前一战，大败刘封，气大振，率骑兵一鼓作气反攻定军山，取得地势后不久，攻占汉中，刘备只得退守巴中。曹昂此战立功被拜为勇孝中郎将。同年十月，曹丕听闻大哥又立战功，便去同司马懿商议对策，曹丕决定派出刺客,准备待曹昂返程时将其截杀。但曹昂在典韦的帮助下化险为夷。事后曹昂将此事禀报给曹操，曹丕因此被放逐，司马懿被下入大狱，最终被掠杀在狱中。220年，曹操去世后，曹昂继魏王。次年，刘协迫于政治压力选择退位，禅位于曹昂。三月曹昂下诏赦免曹丕，令其即刻返回洛阳候命。",
	licuilianzhaoquanding: "李翠莲，是河北梆子《青釭剑》里赵云的妻子，性情贤惠，小家碧玉。剧中赵云长坂大战后又去阻挡追兵，结果与刘备失散，来到西川，遇到了翠莲，二人一见钟情，不久成婚。后赵云出发去找队伍，留下青釭剑作记认。李夫人在等待中生下一子，取名全定。十八年后刘备进了西川，全定带着青釭剑去认父亲，谁知赵云正与诸葛亮打赌，为了不输掉这个赌赵云不认这两母子，后来全定斩将立功，在诸葛亮与众将的劝说下，终于赵云夫妻相认，父子团圆。",
	huan_zhaoyun: "赵云，字子龙，蜀国名将，以勇猛善战、忠诚义烈著称于世。其一生战功卓著，尤在建兴年间，多次随诸葛亮北伐，立下汗马功劳。<br>建兴六年春，诸葛亮为牵制魏军，遣赵云与邓芝领兵出斜谷，佯攻郿县。赵云与邓芝率军急行，沿途广布旗帐，擂鼓呐喊，声势浩大，成功吸引魏军主力。面对曹真大军，赵云临危不乱，凭借精妙的战术和士兵们的英勇，多次击退魏军进攻。期间，赵云更是在乱军之中单骑救主，斩杀大将王双，令魏军胆寒。双方对峙月余，直至诸葛亮成功收复陇右，赵云与邓芝方才率军撤回。<br>建兴八年，诸葛亮再次北伐，攻打魏国长安。赵云作为先锋大将，身先士卒，连克数城，直逼长安城下。在此战中，赵云与张郃激战数十回合，不分胜负。随后，赵云又独斗张虎、乐綝、戴陵三将，一一将其击败，展示了其超凡的武艺。最终，在和张郃的决战中，赵云以诈败之计诱敌深入，一枪刺中张郃，致其重伤身亡，为蜀军攻克长安立下大功。<br>然而，英雄也有迟暮时，在长安之战后不久，赵云因年事已高，体力不支，于军营中病逝。其一生忠诚于蜀汉，勇猛善战，深受士兵和百姓的爱戴。后主刘禅追封其为大将军，以表彰其卓越功勋和忠诚精神。",
	huan_zhanghe: "张郃，魏国骁将，随太祖曹操征战四方，功勋卓著，以其智勇双全，成为魏国后期独当一面的大将。<br>时诸葛亮出祁山，闻陇右三郡叛魏归汉，魏国震动。魏明帝急召张郃，援以重兵，命其速赴街亭，以解陇右之围。张郃领命，率军疾驰，至街亭，与蜀军交战。然蜀军设伏，张郃虽勇猛，终被围困。幸得亲卫死战，张郃方得突围而出，率军退回长安。<br>陇右既失，长安告急。大将军曹真镇守长安，命张郃巡视各城，加固防御。张郃依令行事，使各城得以稳固。<br>诸葛亮于陇右发展，意图反攻。曹真遣张郃率骑兵袭扰陇右，张郃领命，分兵五路，灵活出击。然蜀军早有防备，设下重重包围，张郃骑兵活动范围渐小，终被迫退兵。<br>此后，诸葛亮亲率大军进逼长安，魏国上下皆惊。张郃虽奋力抵抗，然终因蜀军势大，长安城破。张郃于乱军之中，英勇战死，为国捐躯。",
	huan_zhugeliang: "六年春，诸葛亮扬声取道斜谷，以赵云、邓芝为疑兵，驻守箕谷，吸引魏大将军曹真率众抵御。而诸葛亮亲率大军直攻祁山，军容严整，赏罚分明，号令如山。南安、天水、安定三郡因此叛魏归汉，关中震动。魏明帝亲赴长安坐镇，遭张郃抵御诸葛亮。<br>诸葛亮采纳众议，命魏延领兵在前，与张郃战于街亭。同时，诸葛亮采取里应外合之策，先取天水郡，再遣张翼分兵安定，自率大军围困南安。为诱敌深入，诸葛亮采纳马谡之计，对南安郡围三缺一，使敌派使求援。于榆中峡谷口，诸葛亮伏击金城援军，趁虚而入，攻克金城。随后，凉州刺史徐邈拒降，英勇战死。西平太守见势不妙，归降蜀汉，陇西遂平，凉州入蜀。张郃因此退守长安。<br>诸葛亮攻天水时，得良将姜维，如虎添翼。两年后，建兴八年春，诸葛亮两路出兵，以木牛流马运粮，再攻长安魏延领一路兵，经安定、新平至华阴，阻魏援军。诸葛亮亲率益州大军，以赵云为先锋，直逼长安。两军会战，赵云英勇、连斩数将，先登城楼，蜀军士气大振、长安告破。魏主帅曹真被俘，后送还洛阳，不久病逝。<br>长安既下，天下响应。东吴亦发兵合肥，攻魏新城。两年后，建兴十年春，诸葛亮挥师洛阳，魏以司马懿为主帅，两军对峙潼关。司马懿坚壁不出，蜀军难克。诸葛亮为激敌出战，送巾帼妇人衣物于司马懿，并书辱之。魏将愤慨，请战声起，司马懿笑而置之。<br>魏延献策，欲绕潼关奇袭洛阳，诸葛亮从之，并遣细作于洛阳散布司马懿叛国谣言，离间君臣。借此良机，蜀军克潼关。围洛阳三月，魏明帝调兵遣将，皆被蜀将张苞、关兴、赵广等击败。天下郡县，忠汉之士，纷纷响应，遥领蜀汉官职。<br>建兴十一年秋，蜀军发起总攻，洛阳城内士气低落，外援无望。经月余激战，洛阳终破。魏明帝自焚于宫。诸葛亮迎刘禅入主中原，蜀汉一统天下。<br>然诸葛亮未敢懈怠，内理朝政，外御强敌、兼及培养后继之人。日夜操劳，不辞辛劳。建兴十二年春，诸葛亮积劳成疾，病逝于洛阳。刘禅悲痛不已，追封其为琅琊王，以彰其盖世之功与无尽之忠。",
	zhugejun: "诸葛均（生卒年不详），琅邪阳都（今山东省沂南县）人，诸葛珪之子。三国时吴大将军诸葛瑾、蜀汉丞相诸葛亮之弟。在蜀汉官至长水校尉。",
	yanliang: "颜良（？~200年），字公骥，安平郡堂阳县（今河北省新河县）人。东汉末年河北将领。颜良性格促狭，虽骁勇不可独任，为一夫之勇。官渡之战，袁绍令颜良进攻白马（今河南滑县）。曹操采用军师荀攸“声东击西、轻兵掩袭”之计，大败袁军，颜良本人也被关羽亲自斩杀死，白马之围遂解。据说颜之推是其后人。",
	wenchou: "文丑（？~200年），东汉末年河北将领。文丑为一夫之勇。建安五年（200年），带领左将军刘备进驻延津，误中曹操军师荀攸的“饵敌”之计，其麾下“五六千骑”惨败于“不满六百”的曹军骑兵。文丑本人也死于乱军之中，葬于河南省禹州市。",
	yuantan: "袁谭（？－205年），字显思，汝南郡汝阳县，袁绍长子，曾任青州刺史。建安元年（196年），击败田楷、孔融，完全占据青州。袁绍去世后，审配等伪立遗令，拥立袁尚为继承人，袁谭不能继位，心怀愤恨。后袁谭、袁尚二人的矛盾彻底爆发，袁谭联合曹操共同攻打袁尚。建安十年，曹操兴兵进攻南皮，袁谭奋力抵抗，终于在曹操急攻之下战败，为曹纯麾下虎豹骑所杀。",
	yuzhenzi: "评书三国中的人物，其人有徒弟兼义子童渊、徒弟并州李彦，有徒孙常山赵子龙、北地枪王张绣、张任等人。",
	shie: "三国人物，善剑术。桓、灵间，有虎贲王越以剑术称于京师，阿得其法。魏帝曹丕曾从阿学剑术。曹丕在《典论·自叙》中说：“余又学击剑，阅师多矣，四方之法各异，唯京师为善。桓、灵之间，有虎贲王越善斯术，称於京师。河南史阿言昔与越游，具得其法，余从阿学精熟。尝与平虏将军刘勋、奋威将军邓展等共饮，宿闻展善有手臂，晓五兵，又称其能空手入白刃。余与论剑良久，谓将军非法也，余顾尝好之，又得善术，因求与余对。",
	shitao: "石韬，字广元，即石广元，颍川（今河南禹州）人，仕魏，官拜典农校尉、郡守。初平年间，石韬与徐庶一同来到荆州，在荆州时与诸葛亮和庞统等人相善。与崔州平（名钧）、孟公威（名建）、徐元直（名庶）为“诸葛四友”。",
	xiahousone: "夏侯子萼，游卡桌游《三国杀阵面对决》中虚构的人物。在《阵面对决》中，设定为在貂蝉不在时血婆娑的实际首领。在海外服中，设定为夏侯惇的养女，继承了夏侯紫萼的血婆娑，之后“夏侯紫萼”这个名字就被隐匿于历史之中，而“夏侯子萼”则成为了血婆娑的首领“血蔷薇”的固定名号。",
	zhangwei: "张葳，游卡桌游《三国杀阵面对决》中虚构的人物。在《阵面对决》中，设定为被夏侯子萼救下后加入的血婆娑成员。在海外服中，设定为张奂的养女，张奂为宦官迫害时与其失散，为神秘女子所救并学得武艺，后与夏侯紫萼一起建立血婆娑。在李儒焚城时为了保护百姓而牺牲。",
	nashime: "难升米（なしめ，或なんしょうまい）是倭国大夫。景初二年六月，受女王卑弥呼之命，与都市牛利出使魏国，被魏国拜为率善中郎将。",
	jiachong: "贾充（217年—282年），字公闾，平阳襄陵（今山西襄汾）人，三国曹魏至西晋时期大臣，曹魏豫州刺史贾逵之子。西晋王朝的开国元勋。出身平阳贾氏。曾参与镇压淮南二叛和弑杀魏帝曹髦，因此深得司马氏信任，其女儿贾褒（一名荃）及贾南风分别嫁予司马炎弟司马攸及次子司马衷，与司马氏结为姻亲，地位显赫。晋朝建立后，转任车骑将军、散骑常侍、尚书仆射，后升任司空、太尉等要职。更封鲁郡公。咸宁末，为使持节、假黄钺、大都督征讨吴国。吴国平定后，增邑八千户。太康三年（282年），贾充去世。西晋朝廷追赠他为太宰，礼官议谥曰荒，司马炎不采纳，改谥为武。有集五卷。",
	duosidawang: "朵思大王是《三国演义》中人物，南蛮秃龙洞的元帅，孟获弟弟孟优的朋友，据说是南蛮第一智者。",
	wuban: "吴班，字元雄，生卒年不详，兖州陈留郡（治今河南省开封市）人。三国时期蜀汉将领。为领军，随刘备参加伐吴之战，后又随蜀汉丞相诸葛亮参加北伐曹魏的战争，并于公元231年（建兴九年）的北伐中大破司马懿。官至骠骑将军，封绵竹侯。吴班以豪爽侠义著称于当时，又因族妹吴氏是蜀汉穆皇后，在蜀汉将领中有较高的地位。",
	yuejiu: "乐就（？－197），在袁术为攻徐州而大兴七军之际，以督战官之身份担任联络之役。但是，袁术军不幸战败，其也在寿春被曹操军逮捕并遭到斩首。",
	huojun: "霍峻（178年—217年），字仲邈，南郡枝江（今湖北枝江）人，东汉末年刘备麾下名将。其兄霍笃曾在故乡聚部众数百人。后霍笃逝世，刘表以霍峻继承其部曲。208年（建安十三年），刘表病逝，霍峻便率部曲归降刘备，并被任为中郎将。后随刘备入蜀，刘备从葭萌还袭刘璋，留霍峻守葭萌城。张鲁遣将杨帛劝降霍峻，霍峻严词拒绝，杨帛退去。后刘璋将扶禁、向存等率万余人由阆水上，攻围霍峻，城中兵不过数百人，霍峻坚守一年，伺机将其击破。刘备定蜀，嘉霍峻之功，于是分广汉为梓潼郡，以峻为梓潼太守、裨将军。三年后去世，还葬成都。刘备亲率群僚临会吊祭，留宿墓上，当时的人都为他感到荣幸。",
	zhangmancheng: "张曼成（？—184年6月），东汉末年黄巾之乱时南阳黄巾军首领，杀郡守褚贡，一度占据宛城数月，后为秦颉所杀。",
	caozhao: "曹肇（？-244年），字长思，沛国谯县（今安徽亳州）人。三国时期魏国大臣，大司马曹休之子。容貌俊美，有当世才度，深得魏明帝宠信，官至散骑常侍、屯骑校尉。魏明帝临死，与燕王曹宇等托付后事。不果，以长平侯归第。正始五年（244年）卒，追赠为卫将军。",
	wangchang: "王昶（2世纪－259年），字文舒，太原郡晋阳县（今山西太原）人。三国时期曹魏将领，东汉代郡太守王泽之子。出身太原王氏，少有名气，进入曹丕幕府，授太子文学。曹丕即位后，拜散骑侍郎，迁兖州刺史，撰写《治论》、《兵书》，作为朝廷提供施政参考。魏明帝曹叡即位后，升任扬烈将军，封关内侯。齐王曹芳即位，迁徐州刺史，拜征南将军。太傅司马懿掌权后，深得器重，奏请伐吴，在江陵取得重大胜利，升任征南大将军、开府仪同三司，晋爵京陵侯。正元年间（255年），参与平定“淮南三乱”有功，迁骠骑大将军，守司空。甘露四年（259年），去世，赠司徒，谥号为穆。",
	puyangxing: "濮阳兴（？-264年），字子元，陈留（治今河南开封）人，三国时期东吴大臣，吴景帝孙休末年至末帝孙皓初年任丞相。孙权时为上虞县令，后升任尚书左曹、五官中郎将、会稽太守。孙休即位，征召为太常卫将军、平军国事，封外黄侯。永安三年（260年），力主建丹杨湖田，事倍功半，百姓大怨。后升任丞相。永安七年（264年），孙休去世，濮阳兴与张布迎立孙皓。担任侍郎，兼任青州牧。同年被万彧谮毁，流放广州，途中被孙皓派人追杀，并夷三族。",
	re_caohong: "字子廉，沛国谯（今安徽亳县）人，曹操从弟，曾献马并救护曹操。后多随军征伐，平兖州、征刘表、讨祝臂。曹丕即位时封曹洪为骠骑将军。曹叡即位，拜曹洪为后将军，更封乐城侯，后复拜为骠骑将军。曹洪逝世，追谥曰恭侯。",
	jiangji: "蒋济（？—249年5月18日），字子通，楚国平阿（今安徽省怀远县常坟镇孔岗）人。三国后期曹魏名臣，历仕曹操、曹丕、曹睿、曹芳四朝。蒋济在汉末出任九江郡吏、扬州别驾。后被曹操聘为丹杨太守，不久升任丞相府主薄，西曹属，成为曹操的心腹谋士。魏文帝时期，蒋济出任东中郎将，代替曹仁统率大军，后升任尚书。魏明帝时期，蒋济出任中护军，封侯关内，功勋颇多。景初年间担任护军将军、散骑常侍等职。曹芳继位之后，转任领军将军，封昌陵亭侯，又代司马懿为太尉。正始十年（249年），蒋济随司马懿推翻曹爽势力之后，晋封都乡侯，同年卒（一说为蒋济觉得失信于曹爽，不久后自责忧愤而死），谥曰景侯。",
	huchuquan: "呼厨泉（生卒年不详），东汉末年、三国时期匈奴单于。南匈奴羌渠单于之子，于夫罗之弟。于夫罗死后继任成为单于，曾数次依附，又反叛东汉。建安七年（公元202年），呼厨泉统领南匈奴诸部作乱平阳，钟繇率诸军围之。河北袁氏将领高干、郭援等前来增援呼厨泉，与钟繇及关中诸将大战于平阳。最终，呼厨泉惨败，从此归降曹操。建安二十一年（216年），呼厨泉被留在了邺城，南匈奴遂被分为五部。",
	xiahouen: "夏侯恩是古典小说《三国演义》中的人物，为曹操随身之背剑心腹。曹操有宝剑二口：一名“倚天剑”，一名“青釭剑”。倚天剑镇威，青釭剑杀人。倚天剑曹操自佩之，青釭剑令夏侯恩佩之。那青釭剑削铁如泥，锋利无比。《三国演义》第四十一回《刘玄德携民渡江 赵子龙单骑救主》中描写：当时夏侯恩自恃勇力，背着曹操，只顾引人抢夺掳掠。不想撞着赵云，被他一枪刺死。青釭剑自此归赵云所有。",
	xiahoushang: "夏侯尚（？～226年），字伯仁，沛国谯郡（今安徽省亳州市）人。三国时期曹魏将领，征西将军夏侯渊的堂侄。曹操平定冀州，以为军司马、五官将文学，迁黄门侍郎，随曹彰远征乌桓，得胜归来。与魏文帝曹丕亲近友好，以为征南将军，领荆州刺史，假节、都督南方诸军事，攻拔蜀国上庸，平定三郡九县，升为征南大将军；江陵击败吴将诸葛瑾，升为荆州牧，封昌陵乡侯。黄初七年（226年），去世，谥号为悼，其子夏侯玄继嗣。正始四年，配享魏武帝曹操庙庭。",
	zhangnan: "张南（？－公元222年），字文进。三国时期蜀汉将领。刘备攻伐吴国时，张南担任前部。后刘备被陆逊击败，张南兵败战死。",
	fengxí: "冯习（？—222年），字休元，南郡（治今湖北省荆州市公安县）人。三国时期蜀汉将领。随刘备入川，并于刘备攻伐孙吴时担任领军，后在猇亭被吴将陆逊击败，兵败战死。",
	liwei: "李遗，生卒年不详，三国时期蜀汉名臣李恢之子，关羽女儿关银屏之夫。正史鲜有其生平记载，多见于关银屏的民间传说，其名在民间传说中被传为“李蔚”，因为遗为多音字且民间传说为口头相传并不知道具体字形之故，当以史书《三国志》作李遗为正。死后夫妇二人合葬于俞元县（今云南澄江）关三小姐墓。其父去世后，继承了汉兴亭候的爵位。",
	baoxin: "鲍信（151年－192年），泰山平阳（今山东新泰）人。东汉末年济北相，讨伐董卓的诸路人马之一。鲍信受何进征召在外募兵，回到洛阳时适逢董卓进京，鲍信劝袁绍除掉董卓，袁绍不同意。后袁绍、曹操等人起兵对抗董卓，鲍信也起兵响应。后联盟破裂，鲍信劝戒曹操静观其变。青州黄巾军进攻兖州，刺史刘岱不听鲍信所劝贸然出战，兵败战死。鲍信便把曹操迎立为兖州牧。在与黄巾军交战期间，鲍信为救曹操不幸战死，曹操后来追记功绩，赐封其子。",
	bingyuan: "邴原（生卒年不详），字根矩，北海朱虚（今山东临朐东）人。东汉末年名士、大臣。邴原家贫、早孤。初为北海相孔融所举。曹操为司空时，任邴原为东阁祭酒。建安十五年（210年），邴原担任丞相征事，后又代凉茂为五官将长史，闭门自守，非公事不出。随曹操征吴，于途中去世。",
	jianshuo: "蹇硕（？—189年），东汉末宦官。中平五年（188年），蹇硕为上军校尉，汉灵帝以蹇硕壮健而有武略，对其特别信任，并以其为西园军元帅，领导袁绍、曹操等八校尉，以监督司隶校尉以下诸官。蹇硕虽然握有兵权，但对何进非常畏忌，曾和宦官们一起说服灵帝派遣何进西击边章、韩遂。中平六年（189年），灵帝在病重时将刘协托给蹇硕。灵帝去世后，蹇硕想先杀何进再立刘协为天子，但因手下司马潘隐与何进有旧对何进使眼色而失败。刘辩继承帝位后，蹇硕与中常侍赵忠、郭胜等写信欲合谋除去何进兄弟，因郭胜与何进为同郡且何进及何皇后发迹亦有其功劳于是亲信何氏便怂恿赵忠等人不听蹇硕之计，且将蹇硕的书信告知何进，何进于是便派黄门将之诛杀，其部下士兵亦被何进所领。",
	liufuren: "刘夫人，东汉末年军阀袁绍的后妻，袁谭与袁尚的母亲。袁绍的二子中，袁谭年长而贤惠，袁尚年幼相貌美好。袁绍的后妻刘夫人有宠，她偏爱少子袁尚而讨厌长子袁谭，多次称赞袁尚的才能，袁绍也为三子的容貌感到惊奇，想要作为继承人，于是让袁谭做哥哥的后代，出外任青州刺史，后导致二子相争。。",
	niufudongxie: "牛辅，东汉末年武将，东汉相国董卓的女婿。董翓，牛辅之妻，董卓之女。牛辅曾任中郎将，征讨白波军，不能取胜。董卓被杀时，牛辅别屯于陕地。吕布派李肃前去征讨牛辅，被牛辅击败。后来，牛辅营中有士兵半夜背叛出逃，造成内乱，牛辅以为整营皆叛，于是带着金银珠宝，独与亲信胡赤儿等五六人逾城北渡河。赤儿等人以绳索系在牛辅腰间将其从城头放下，但赤儿等因为谋财而在离地面数丈高的地方就松开了绳子使得牛辅重重摔在地上腰部受伤，而后赤儿与诸胡人将牛辅斩首，将其首级送去长安。",
	tw_zhangji: "张既（？—223年），字德容，冯翊高陵（今陕西西安市高陵区）人。汉末三国时期曹魏名臣。举秀才出身，授新丰县令，治绩为三辅第一。河东之战时，劝说马腾参与讨伐高干、张晟叛乱。迁京兆尹，抚民兴政，联合夏侯渊平宋建，定临洮，取狄道，安郡民，迁徙氐人。张鲁投降后，建议曹操迁徙汉中百姓充实三辅，辅助曹洪击败吴兰。魏国建立后，拜尚书。黄初二年（221年），临危受命，拜雍州刺史，平定诸胡叛乱。迁凉州刺史，封西乡侯。在任期间，降苏衡，邻戴众，修工事，安抚百姓，平定西平郡麹光叛乱。一生以惠政闻名，征辟杨阜、胡遵等人，皆有名位。黄初四年（223年）去世。魏明帝曹叡即位后，追谥肃侯，其子张缉为关内侯。",
	qiaorui: "桥蕤（？—197年），东汉末年袁术部下将领，为袁术开拓地盘立下了一定战功。曹操进攻袁术时，担任迎击军的先锋。在寿春与曹操军大战，被夏侯惇杀死。据正史记载，他曾经被袁术任命为大将军。",
	weixu: "魏续，东汉末年吕布帐下名将。与吕布有亲，吕布将高顺兵归续管。汉献帝建安三年（198年），曹操率军攻吕布，围之三月。魏续与侯成、宋宪缚陈宫，降曹。吕布被迫降，被缢杀在白门楼。",
	yanxiang: "阎象，东汉末期人物，袁术的主簿。献帝兴平二年（195），手执玉玺的袁术要称帝时，问于部下，只有阎象引用周文王虽拥有三分之二的天下还向殷称臣的故事进行劝谏。却未被采纳。",
	yufuluo: "东汉时匈奴单于。亦称於夫罗、栾提于夫罗、于扶罗。羌渠单于子，右贤王。前赵刘渊之祖。于东汉中平年间带兵来到中原协助东汉政府镇压起义，赶上本国叛乱，其父被杀，于是留在中原，与白波军联合，在太原、河东等地劫掠。汉末军阀混战之际，于夫罗先后与袁绍、张杨、袁术等人联合，两次与曹操交战，均被击败。后来，于夫罗去世，其弟呼厨泉继任成为单于，其子刘豹被立为左贤王。",
	sp_xunchen: "荀谌，字友若，荀彧之兄（一说荀彧之弟），荀绲之子，颍川人。曾任军阀袁绍的幕僚。帮助袁绍游说韩馥，夺取了冀州。",
	sp_xujing: "许靖（？—222年），字文休，汝南郡平舆县（今河南省平舆县）人。汉末至三国蜀汉时期重臣、名士、评论家。许靖因与从弟许劭俱以品评人物而闻名于世。后被刘翊推举为孝廉，任尚书郎。曾先后投奔孔伷、陈祎、许贡、王朗等人，于孙策攻王朗前与家属俱避难交州，受到交趾太守士燮礼待。其后受益州牧刘璋邀请，相继为巴郡、广汉、蜀郡太守。于刘备包围成都时欲越墙叛逃，为刘璋所获。刘备定蜀后欲将其弃用，在法正的建议下方以其为左将军长史。建安二十三年（218年），刘备称汉中王，任命许靖为汉中王傅。章武元年（221年），刘备称帝，任命许靖为司徒，位列三公。章武二年（222年），去世。有文集二卷。",
	sp_zongyu: "宗预（？－264年），字德艳，荆州南阳郡安众县（今河南省南阳市）人。三国时期蜀汉官员、将领。曾随张飞入蜀助平益州，又受辟为丞相诸葛亮手下主簿，升任参军、右中郎将。诸葛亮逝世后，宗预受命出使孙吴，得到孙权的赞赏。迁后将军，出督永安，又升任征西大将军，并受封关内侯。公元258年（景耀元年），因病回成都，受任镇军大将军。蜀汉灭亡后，宗预随后主刘禅徙往洛阳，在中途病逝。宗预为人坦率耿直，多次出使孙吴并深得孙权的敬重，为吴、汉两国同盟的巩固作出了一定的贡献。",
	sp_chendong: "陈武，东吴将领，孙策攻打刘繇，陈武前来相助，孙策非常喜爱陈武，拜为校尉，使作先锋。陈武以十数骑兵力杀敌五十余人。后于赤壁等战役屡立功勋。董袭献上严虎的人头来降孙策。赤壁之战，董袭受周瑜命，分兵去汉阳，合肥会战时接应太史慈，逍遥津支援孙权。濡须口之战时，董袭在船上督战，船覆董袭坚守殉职。",
	xia_wangyue: "王越，东汉末年游侠（生卒年不详），乃辽东燕山人士，擅使剑术， 三国时期史阿的师父，曹丕的师公，官职虎贲将军。在史书《典论》中略有记载。",
	liyàn: "李彦，号称\"并州第一戟\"，是童渊的师兄。早年间两人在玉真子门下一起习武，后成年出师开枝散叶。同为并州人的吕布在得知李彦的名声后，投入其门下学习武艺。",
	re_fazheng: "字孝直，本为刘璋部下，刘备围成都时劝说刘璋投降，而后又与刘备进取汉中，献计将曹操大将夏侯渊斩首。法正善奇谋，深受刘备信任和敬重。",
	xin_guyong: "为蔡邕之徒。其为人少言语，不饮酒，严厉正大，被张纮推荐仕于孙权。孙权任命他为会稽郡丞，行太守事，后不断升迁，官至吴国丞相。顾雍为官，多进良言，有功于吴。",
	zhaoe: "赵娥，东汉酒泉郡禄福县（即肃州）人。丈夫庞子夏，表氏县（今高台县）人。庞子夏去世后，赵娥在禄福县抚养其子庞淯。她的父亲被李寿杀死。灵帝光和二年（公元179年）二月上旬的一天早晨，赵娥在都亭前与李寿相遇，她奋力挥刀杀死了李寿，随后到了都亭尊长的面前认罪伏法。后来，凉州刺史周洪、酒泉太守刘班等人共同上表朝廷，禀奏赵娥的烈义行为，刻石立碑显其赵家门户。黄门侍郎梁宽还著书追述赵娥的事迹，为其作传。西晋政治家傅玄为其作《秦女休行》诗，加以赞美。",
	xiahouzie: "夏侯紫萼，游卡桌游《三国杀阵面对决》中虚构的人物。幼年因天天帮病种的母亲采紫萼得其名。亲眼目睹母亲被宦官所杀，愤怒之下夺过佩剑斩下宦官的头颅。被神秘人所救，发现了自己的身世，决心与宦官争斗到底。后再闯荡江湖的过程中，与夏侯惇义结金兰，以夏侯家姓氏称呼。",
	yangang: "严纲（163~191年），东汉末年公孙瓒部下的冀州刺史。汉献帝初平二年（191年），袁绍与公孙瓒在界桥交战，严纲为袁绍部下麴义所斩。",
	gongsunfan: "公孙范，辽西令支（今河北迁安）人。东汉末年武将，公孙瓒从弟，官至勃海太守。公孙瓒起兵攻打袁绍之时，袁绍畏惧公孙瓒的势力，将自己的勃海太守印绶给予公孙范，意图和解，结果公孙范反而起勃海之兵帮助公孙瓒。初平二年（191年），公孙范以勃海兵助公孙瓒率二万人大破青、徐黄巾军。最后于界桥之战与公孙瓒一同败走。",
	zhangzhao: "张昭（156年－236年），字子布。徐州彭城县（今江苏省徐州市）人。汉末三国时期孙吴政权重臣。东汉末年，张昭为避战乱而南渡至扬州。孙策创业时，任命其为长史、抚军中郎将，将文武之事都委任于张昭。孙策临终前，将其弟孙权托付给张昭，张昭率群僚辅立孙权，并安抚百姓、讨伐叛军，与周瑜等辅助孙权稳定局势。孙权每次出征，常留张昭镇守后方，领幕府事，并敬称他为“张公”。赤壁之战时，张昭鉴于曹操势大，持主降论，从而被排挤出军政决策中心。孙权代理车骑将军时，任命张昭为军师。孙权被封为吴王后，任绥远将军，封由拳侯。此后曾参与撰定朝仪。孙权两次要设立丞相时，众人都推举张昭，孙权以张昭敢于直谏、性格刚直为由而不用他，先后用孙邵、顾雍。黄龙元年（229年），孙权称帝，张昭以年老多病为由，上还官位及所统领部属，改拜辅吴将军、班亚三司，改封娄侯。晚年时一度不参与政事，在家著书，即使偶有参加朝议，也常与孙权产生激烈冲突。嘉禾五年（236年），张昭去世，享年八十一岁，谥号“文”。张昭容貌严正，敢于直言谏诤，一生以忠于孙氏基业为任，但因其与孙权在个性、军政策略等方面的深层矛盾，使其以“入宫则拜孤，出宫则拜君”的地位，却终身不得任丞相。著有《春秋左氏传解》及《论语注》，今皆佚失。",
	zhanghong: "张纮（153年～212年），字子纲，徐州广陵（江苏省扬州市广陵区人）人。东汉末年文学家、官员，和张昭一起合称“二张”。曾被大将军何进、太尉朱儁、司空荀爽辟为掾属，皆不就，避难江东。孙策平定江东前，亲自多次登门邀请，张纮出仕为官。孙权即位时，建议孙权迁都秣陵。建安十七年（212年），病逝，时年六十岁，孙权为之流涕。"
};
// character/tw/characterFilter.js
var characterFilters = {
	nashime(mode) {
		return mode != "guozhan";
	},
	tw_xiahouba(mode) {
		return mode != "guozhan";
	}
};
// character/tw/dynamicTranslate.js
var dynamicTranslates = {
	twyishi(player, skill) {
		const bool = player.storage[skill];
		let yang = "你可弃置X张牌并回复1点体力", yin = "你可对自己造成1点伤害并摸X+1张牌";
		if (bool) yin = `<span class="bluetext">${yin}</span>`;
		else yang = `<span class="firetext">${yang}</span>`;
		return `转换技，每回合限一次，当你的体力值变化后，阳：${yang}；阴：${yin}（X为你已损失体力值）。`;
	},
	twsbzhenliang(player, skill) {
		const bool = player.storage[skill];
		let yang = "出牌阶段限一次，你可以弃置X张与“任”颜色相同的牌并对攻击范围内的一名角色造成1点伤害（X为你与其体力值之差且X至少为1）", yin = "你的回合外，一名角色使用或打出牌结算完成后，若此牌与“任”类别相同，则你可以令至多两名角色各摸两张牌";
		if (bool) yin = `<span class='bluetext'>${yin}</span>`;
		else yang = `<span class='firetext'>${yang}</span>`;
		return `转换技，阳：${yang}；阴：${yin}。`;
	},
	twsaoting(player, skill) {
		const bool = player.storage[skill];
		let yang = "你可将一张伤害牌当【决斗】使用", yin = "你可将一张伤害牌当【酒】使用";
		if (bool) yin = `<span class='bluetext'>${yin}</span>`;
		else yang = `<span class='firetext'>${yang}</span>`;
		return `转换技，阳：${yang}；阴：${yin}。若你以此法使用牌指定了已受伤角色为目标，你摸一张牌。`;
	},
	twhuju(player, skill) {
		const bool = player.storage[skill];
		let yang = `你令${get.poptip("twjianyan")}拥有者的手牌上限+1`, yin = `你令${get.poptip("twjizhi")}拥有者的出【杀】次数+1`;
		if (bool) yin = `<span class='bluetext'>${yin}</span>`;
		else yang = `<span class='firetext'>${yang}</span>`;
		return `锁定技，转换技，阳：${yang}；阴：${yin}。`;
	},
	twdangjiang(player, skill) {
		const bool = player.storage[skill];
		let yang = "你可将一张非伤害牌当【无中生有】使用", yin = "你可将一张非伤害牌当无距离限制的任意【杀】使用";
		if (bool) yin = `<span class='bluetext'>${yin}</span>`;
		else yang = `<span class='firetext'>${yang}</span>`;
		return `转换技，阳：${yang}；阴：${yin}。若你以此法使用牌指定了未受伤角色为目标，你摸一张牌。`;
	},
	twjieyuan(player, skill) {
		if (!player.storage.twfenxin_achieve) return lib.translate[skill + "_info"];
		return lib.translate[skill + "2_info"];
	},
	twfeifu(player) {
		const bool = player.storage.twfeifu;
		let yang = "当你成为【杀】的唯一目标后", yin = "当你使用【杀】指定唯一目标后";
		if (bool) yin = `<span class='bluetext'>${yin}</span>`;
		else yang = `<span class='firetext'>${yang}</span>`;
		return `锁定技，转换技。阳：${yang}；阴：${yin}，目标角色须交给使用者一张牌。若此牌为装备牌，则使用者可使用此牌。`;
	},
	twfengpo(player) {
		if (player.storage.twfengpo) return "当你使用【杀】或【决斗】指定唯一目标后，你可观看目标角色的手牌并选择一项：⒈摸X张牌。⒉令此牌的伤害值基数+X（X为其手牌中的红色牌数）。";
		return "①当你使用【杀】或【决斗】指定唯一目标后，你可观看目标角色的手牌并选择一项：⒈摸X张牌。⒉令此牌的伤害值基数+X（X为其手牌中的♦数）。②当你杀死一名角色后，你将〖凤魄①〗中的“♦数”改为“红色牌数”。";
	},
	twjiexun(player) {
		return lib.translate[player.hasSkill("funan_jiexun") ? "twjiexunx_info" : "twjiexun_info"];
	},
	twzhenliang(player) {
		const bool = player.storage.twzhenliang;
		let yang = "出牌阶段限一次。你可以弃置一张牌并对攻击范围内的一名角色造成1点伤害", yin = "当你或你攻击范围内的一名角色于你的回合外受到伤害时，你可以弃置一张牌令此伤害-1。然后若你以此法弃置的牌颜色与“任”的颜色相同，你摸一张牌";
		if (bool) yin = `<span class='bluetext'>${yin}</span>`;
		else yang = `<span class='firetext'>${yang}</span>`;
		return `转换技，阳：${yang}；阴：${yin}。`;
	},
	twdengjian(player) {
		let str = "①其他角色的弃牌阶段结束时，你可以随机获得本回合所有造成伤害的牌对应的实体牌的其中一张与你本轮以此法获得的牌的颜色均不同的【杀】，称为“剑法”。";
		if (player.isTempBanned("twdengjian")) str = "<span style=\"opacity:0.5\">" + str + "</span>";
		str += "②你使用“剑法”牌不计入次数限制。";
		return str;
	},
	twduwang(player) {
		let str = "使命技。";
		if (!player.storage.twduwang_fail) str += "①";
		str += "出牌阶段开始时，你可以选择至多三名有牌的其他角色，摸X张牌（X为选择角色数+1），然后这些角色依次将一张牌当【决斗】对你使用。";
		if (!player.storage.twduwang_fail) str += `\
			②当你处于濒死状态时，其他角色不能对你使用【桃】。\
			③使命：使用【决斗】或成为【决斗】目标的次数之和不小于4（若游戏总人数小于4则改为3）。\
			④成功：准备阶段，若你于你的上回合完成了〖独往③〗的使命，则你重置${get.poptip("twduwang")}并将${get.poptip("twduwang")}修改至只保留〖独往①〗的效果，选择一项：⒈获得${get.poptip("twxiayong")}；⒉重置${get.poptip("twylyanshi")}并令其获得历战效果。\
			⑤失败：当你死亡时，使命失败。`;
		return str;
	},
	twylyanshi(player) {
		return lib.translate[(player.storage.twduwang_ylyanshi ? "twylyanshix" : "twylyanshi") + "_info"];
	},
	twjielv(player) {
		if (player.storage.isInHuan) return lib.translate.twjielvx_info;
		return lib.translate.twjielv_info;
	},
	twbeiding(player) {
		if (player.storage.isInHuan) return lib.translate.twbeidingx_info;
		return lib.translate.twbeiding_info;
	}
};
// character/tw/perfectPairs.js
var perfectPairs_default = {};
// character/tw/voices.js
var voices_default = {
	"#twdumou1": "大军浮江百万，今欲亮其锋！",
	"#twdumou2": "选锋择将，练我东吴雄师！",
	"#twhantian1": "熯天焚江，焰吞万里！",
	"#twhantian2": "此火仅为小诫，再犯必不留情！",
	"#huan_zhouyu:die": "伯符之业，瑜虽身死亦当佑之…… ",
	"#twliwu1": "终有一日，我必尽得江东！",
	"#twliwu2": "兵马在我之手，何患玉玺有失？",
	"#twliwu3": "众将与我同心讨贼，来日皆可踞土封疆！",
	"#twliwu4": "转战大江南北，扬我孙氏之名！",
	"#twsaoting1": "尽诛宵小妖邪，吾必不死不休！",
	"#twsaoting2": "若不扫平群寇，何可为江东之主！",
	"#twjianyan1": "今九州俱裂，然终为我囊中之物！",
	"#twjianyan2": "据三江以观成败，再伺进图之机。",
	"#twjianyan3": "功伐无往不利，霸业当在此时！",
	"#twsuzhen1": "吾已扫平战事，当卸天下之兵！",
	"#twsuzhen2": "修兵当贵于精，孰言多多益善？",
	"#twsuzhen3": "天下已由吾统，汝等俯手足矣！",
	"#twdangjiang1": "霸王在世，亦难成吾这般功业！",
	"#twdangjiang2": "拓宇开疆，四野当颂吾名！",
	"#twjizhi1": "今非哭泣之时，汝当继父兄之任！",
	"#twjizhi2": "三江已靖，四海之业当由汝开创！",
	"#huan_sunce:die": "尔等宵小，便是斗至阴司，也还是我赢！",
	"#huan_sunce_shadow:die": "未能尽扫九州，只恨大梦先觉……",
	"#twshuyin1": "礼乐声声人耳，太平口口不绝。",
	"#twshuyin2": "江东礼乐乐土，岂是兵戈所及？",
	"#twfangyan1": "军士征战于外，我等当共协于内。",
	"#twfangyan2": "军民同心协力，共抗外来之敌。",
	"#huan_xiaoqiao:die": "纵使同心为国，难阻夫妻别离。",
	"#twguose1": "夫君今统一方，更应慎之再慎。",
	"#twguose2": "如今江南初定，何不与民生息？",
	"#twliuli1": "每忆数载情深，更忧生死别离。",
	"#twliuli2": "居安防微杜渐，危时方得无忧。",
	"#huan_daqiao:die": "不求肇建之功，只求此生不离……",
	"#huan_caochong:die": "骨肉至亲，何必至此……",
	"#twfushu1": "东风不吝回青意，当还病树万木春。",
	"#twfushu2": "常怀仁爱之心，天必不绝其路。",
	"#twxiumu1": "你我共辅皇兄大业，大魏必享国万年！",
	"#twxiumu2": "手足之情，岂能为权欲所动？",
	"#twchenxun1": "待我上马，拔得头筹！",
	"#twchenxun2": "阵斩敌将，名扬四海！",
	"#huan_liufeng:die": "断臂之犬，焉能挡我？……呃啊！",
	"#twmiewei1": "龙骧、陷阵，焉挡我虎贲之师！",
	"#twmiewei2": "汝等千军，今亦为吾一人所围！",
	"#twmiyong1": "虎狼之躯，百战无败！",
	"#twmiyong2": "铁戟亡魂无数，血甲锋迹犹存！",
	"#huan_dianwei:die": "黄泉路上，某亦护主公左右……",
	"#twqianxiong1": "暗伏甲士，待机而行。",
	"#twqianxiong2": "明既不能取胜，不妨以暗箭诛之。",
	"#twzhengshi1": "身陷王侯之门，自然有此一遭。",
	"#twzhengshi2": "世子之位，非我莫属！",
	"#twzhengshi3": "哈哈哈哈，一步之遥，可成吾业！",
	"#twjunsi1": "既然如此，休怪为兄无情。",
	"#twjunsi2": "鞭笞天下，方可昭吾之威德！",
	"#twjunsi3": "呃啊，手足之患不除，吾心病难医！",
	"#twjunsi4": "僭越之徒，何敢妄加染指！",
	"#huan_caopi:die": "天授吾以大任，何故复而夺之…",
	"#twhanhong1": "鸿雁撷诗去，天地入怀来！",
	"#twhanhong2": "振翻凌霄汉，弃梅引风章。",
	"#twhuazhang1": "起承转合处，自有风云生。",
	"#twhuazhang2": "文心蕴天地，笔落引凤鸣。",
	"#twhuazhang3": "谐君且看，此篇之才当值几斗？哈哈哈哈！",
	"#huan_caozhi:die": "从此江海寄浮生。",
	"#twbeixing1": "荆襄之地，容不得异根异刺。",
	"#twbeixing2": "蔡氏帐下，敢有逆鳞者，当诛！",
	"#twhuiyu1": "长子失德，当刑以正视听!",
	"#twhuiyu2": "少子有成，当表儿母春风!",
	"#tw_zhangyun:die": "荆襄大业，终毁于党同伐异。",
	"#twfenxian1": "众将听令，举火离船!",
	"#twfenxian2": "曹军百万之众，岂惧某一个老卒乎?",
	"#twjuyan1": "火攻之计虽败，亦可舍生以助功成!",
	"#twjuyan2": "哈哈哈哈，老夫此身有何足惜，但求破贼而已!",
	"#huan_huanggai:die": "功败……垂成……",
	"#twshiyi1": "断玨凭引，溯念前尘。",
	"#twshiyi2": "淯水涛声，亦如当年。",
	"#twchunhui1": "凯风自南，吹彼棘心。",
	"#twchunhui2": "寸草春晖，熏蒿雨怆。",
	"#huan_dingshangwan:die": "今生之缘未断，还盼来生……",
	"#twchihui_huan_caoang_shadow1": "欲成王业，蜡炬成灰终无悔！",
	"#twchihui_huan_caoang_shadow2": "但为大魏社稷，又何顾此身！",
	"#twhuangzhu_huan_caoang_shadow1": "赤心所念，只愿天下清明！",
	"#twhuangzhu_huan_caoang_shadow2": "魏室初兴，长夜终尽。",
	"#twliyuan_huan_caoang_shadow1": "退临深意，幡然腾空！",
	"#twliyuan_huan_caoang_shadow2": "爪甲碎尽，引灵显辉！",
	"#twjifa1": "往昔如水旧新事，身赴黄夕又经年。",
	"#twjifa2": "淯水川流如斯，难尽昔日扰攘。",
	"#huan_caoang_shadow:die": "纵天予再造之恩，然恨吾亦未能成业……",
	"#twchihui1": "愿舍身以照长夜，助父亲突破重围！",
	"#twchihui2": "冷夜孤光，亦怀炽焰于心。",
	"#twfuxi1": "身为残叶之灰，此心亦向光明。",
	"#twfuxi2": "煌煌昔日，吾可复见之。",
	"#twhuangzhu1": "既见明日煌煌，何惧长夜漫漫！",
	"#twhuangzhu2": "九天之光，终破长空！",
	"#twliyuan1": "虽九死之地，亦当搏一线生机！",
	"#twliyuan2": "吾志在天下万方，岂能困亡于此！",
	"#huan_caoang:die": "漫漫长夜，何时可见光明……",
	"#twshouzhu1": "离别教诲，均谨记于心。",
	"#twshouzhu2": "兄长此去，恰如龙入青天。",
	"#twdaigui1": "勤耕陇亩地，并修德与身。",
	"#twdaigui2": "田垄不可废，耕读不可怠。",
	"#twcairu1": "勤学广才，秉宁静以待致远。",
	"#twcairu2": "读群书而后知，见群贤而思进。",
	"#tw_zhugejun:die": "战火延绵，不知兄长归期……",
	"#twciyin1": "虽为纤弱之身，亦当为吾儿遮风挡雨。",
	"#twciyin2": "纵有狼虎于前，定保吾儿平安。",
	"#twchenglong1": "这次，换孩儿来保护母亲！",
	"#twchenglong2": "儿虽年幼，亦当立丈夫之志！",
	"#licuilianzhaoquanding:die": "李翠莲：吾儿，前路坎坷，为母恐不能再行……<br>全定：母亲，母亲！（哭泣声）",
	"#twzongquan1": "大权不可旁落，且由老夫暂领。",
	"#twzongquan2": "将在外而君死社稷，自不受他人之制！",
	"#twguimou1": "再立大魏新政，招天下怀魏之人！",
	"#twguimou2": "诸葛贼计已穷，且看老夫此番谋略何如！",
	"#huan_simayi:die": "天命已定，汝竟能……逆之！",
	"#twlifeng1": "十年磨一剑，今日欲以贼三军试锋！",
	"#twlifeng2": "业火炼锋，江水淬刃，方铸此师！",
	"#twniwo1": "疲敌而取之以逸，其势易也。",
	"#twniwo2": "吊其心、疲其势，则可以静制动，以弱胜强。",
	"#huan_luxun:die": "但为大吴万世基业，臣死亦不改匡谏之心！",
	"#twqiji1": "久攻不克？待我奇功灭敌！",
	"#twqiji2": "依我此计，魏都不日可下！",
	"#twpiankuang1": "有延一人，足为我主克魏吞吴！",
	"#twpiankuang2": "非我居功自傲，实为吴魏之辈不足一提！",
	"#huan_weiyan:die": "若无粮草之急，何致有今日之败……",
	"#twguihan1": "天下分合，终不改汉祚之名。",
	"#twguihan2": "平南安北，终携百姓治太平。",
	"#twrenxian1": "朕虽驽钝，幸有众爱卿相助。",
	"#twrenxian2": "知人善用，任人唯贤！",
	"#twyanzuo1": "若无忠臣良将，焉有今日之功。",
	"#twyanzuo2": "卿等安国定疆，方有今日之统。",
	"#huan_liushan:die": "天下分崩离乱，再难建兴……",
	"#twqinghan1": "二十四代终未尽，今以一隅誓还天！",
	"#twqinghan2": "维继丞相遗托，当负擎汉之重。",
	"#twzhihuan1": "贪心祸国谗言媚主，汝罪不容诛！",
	"#twzhihuan2": "阉宦小人，何以蔽天！",
	"#huan_jiangwei:die": "九州未定，维……有负丞相遗托。",
	"#twlingyin1": "我自逍遥天地，何拘凡尘俗法。",
	"#twlingyin2": "朝暮露霞雾，夜枕夕缠绵。",
	"#twxianyuan1": "顺天者，天助之。",
	"#twxianyuan2": "所思所寻，皆得天应。",
	"#huan_zhugeguo:die": "仙缘已了，魂入轮回。",
	"#twbeiding1": "众将同心扶汉，北伐或可功成。",
	"#twbeiding2": "虽失天时地利，亦有三分胜机。",
	"#twjielv1": "竭一国之材，尽万人之力。",
	"#twjielv2": "穷力尽心，亮必以血补天。",
	"#twhunyou1": "扶汉兴刘，夙夜沥血，忽入草堂梦中。",
	"#twhunyou2": "一整山河，以明己志，昔日言犹记否？",
	"#huan_zhugeliang:die": "先帝遗志未竟，吾怎可终于半途……",
	"#twbeiding_huan_zhugeliang_shadow1": "内外不懈如斯，长安不日可下。",
	"#twbeiding_huan_zhugeliang_shadow2": "先帝英灵冥鉴，此番定成夙愿。",
	"#twjielv_huan_zhugeliang_shadow1": "出箕谷，饮河洛，所至长安。",
	"#twjielv_huan_zhugeliang_shadow2": "破司马，废伪政，誓还帝都。",
	"#twhuanji1": "以计中之计，调雍凉戴甲，天下备鞍。",
	"#twhuanji2": "借计代兵，以一隅抗九州。",
	"#twchanggui1": "隆中鱼水，永安星落，数载恍然隔世。",
	"#twchanggui2": "铁马冰河，金台临望，倏醒方叹无功。",
	"#huan_zhugeliang_shadow:die": "一人之愿，终难逆天命……",
	"#twjiezhan1": "血尽鳞碎，不改匡汉之志！",
	"#twjiezhan2": "龙胆虎威，百险千难誓相随！",
	"#twlongjin1": "龙烬沙场，以全大汉之荣光！",
	"#twlongjin2": "长坂龙魂犹在，吟哮万里长安！",
	"#longdan_sha_huan_zhaoyun1": "进退有度，百战无伤！",
	"#longdan_sha_huan_zhaoyun2": "龙魂缠身，虎威犹在！",
	"#chongzhen_huan_zhaoyun1": "众将士，且随老夫再战一场！",
	"#chongzhen_huan_zhaoyun2": "出入千军万马，经年横站八方！",
	"#huan_zhaoyun:die": "转战一生，终得见兴汉之日……",
	"#twkuiduan1": "蜀军大败，吾等岂能失此战机！",
	"#twkuiduan2": "求胜心切，竟轻中贼计！",
	"#huan_zhanghe:die": "老卒迟暮，恨，不能再报于国……",
	"#xunde1": "陛下所托，臣必尽心尽力！",
	"#xunde2": "纵吾荏弱难持，亦不推诿君命！",
	"#chenjie1": "臣心怀二心，不可事君也。",
	"#chenjie2": "竭力致身，以尽臣节。",
	"#simafu:die": "身辅六公，亦难报此恩……",
	"#twduwang1": "阿瞒聚众来犯，吾一人可挡万敌！",
	"#twduwang2": "勇绝河北，吾足以一柱擎天！",
	"#twylyanshi1": "今破曹军，明日当直取许都！",
	"#twylyanshi2": "全军整肃，此战不得有失！",
	"#twxiayong_tw_yanliang1": "呃啊，马失前蹄，大意了！",
	"#twxiayong_tw_yanliang2": "哈哈哈，先发制人！",
	"#tw_yanliang:die": "哥哥，切不可轻敌！",
	"#twjuexing1": "阿瞒且寄汝首，待吾一骑取之！",
	"#twjuexing2": "杀！尽奸贼败军之众！",
	"#twxiayong1": "一招之差，不足决此战胜负！",
	"#twxiayong2": "这般身手，也敢来战我？",
	"#tw_wenchou:die": "黄泉路上，你我兄弟亦不可独行……",
	"#twqiaosi1": "身居长位，犹处峭崖之巅。",
	"#twqiaosi2": "为长而不得承嗣，岂有善终乎？",
	"#twbaizu1": "今袁氏之事，岂独因我？",
	"#twbaizu2": "长幼之序不明，何惜操戈以正！",
	"#tw_yuantan:die": "咄，儿过我，必使富贵。呃……！",
	"#twhuajing1": "瞬息之间，已蕴森罗万象之法！",
	"#twhuajing2": "万般兵器，皆由吾心所化！",
	"#twtianshou1": "既怀远志，此武可助汝成之！",
	"#twtianshou2": "汝得此术，当勤为善行，勿动恶念！",
	"#xia_yuzhenzi:die": "吾身归去，如化大道……",
	"#twdengjian1": "百家剑法之长，皆凝于此剑！",
	"#twdengjian2": "君剑法超群，观之似有所得！",
	"#twxinshou1": "传汝于心，授汝以要！",
	"#twxinshou2": "公子少怀大志，可承吾剑！",
	"#xia_shie:die": "江湖路远，吾等终会有再见之时……",
	"#twjieqiu1": "元直莫慌，石韬来也！",
	"#twjieqiu2": "一群鼠辈，焉能挡我等去路！",
	"#twenchou1": "江湖快意，恩仇必报！",
	"#twenchou2": "今日之因，明日之果！",
	"#xia_shitao:die": "想不到竟中了官府的埋伏……",
	"#twzhongyi1": "忠照白日，义贯长虹！",
	"#twzhongyi2": "忠铸吾骨，义全吾身！",
	"#twchue1": "关某此生，誓斩天下恶徒！",
	"#twchue2": "政法不行，羽当替天行之！",
	"#xia_guanyu:die": "丈夫终有一死，唯恨壮志难酬……",
	"#twshenyi1": "施仁德于天下，伸大义于四海！",
	"#twshenyi2": "汉道虽衰，亦不容汝等奸祟放肆！",
	"#twxinghan1": "继先汉之荣，开万世泰平！",
	"#twxinghan2": "立此兴汉之志，终不可渝！",
	"#xia_liubei:die": "楼桑羽葆，终是一梦……",
	"#twchengxi1": "从今日始，血婆娑由我继之。",
	"#twchengxi2": "夏侯之名，吾师之愿，子萼定不相负！",
	"#xia_xiahousone:die": "蔷薇凋零，永沉血海……",
	"#twdanlie1": "师者如父，辱师之仇亦如辱父！",
	"#twdanlie2": "壮士自怀豪烈胆，初生幼虎敢搏龙！",
	"#xia_xiahoudun:die": "英雄烈胆，何惧泉台一战……",
	"#twhuzhong1": "此难当头，吾誓保百姓无恙！",
	"#twhuzhong2": "天崩于前，吾必先众人而死！",
	"#twfenwang1": "洛阳逢此大难，吾，亦难脱身。",
	"#twfenwang2": "大火之下，黑影，已无所遁形！",
	"#xia_zhangwei:die": "百姓……安否……",
	"#twquanqian1": "欲承奕世之基，当迁龙兴之地。",
	"#twquanqian2": "吴郡僻远，宜迁都秣陵，以承王业。",
	"#twrouke1": "宽以待人，柔能克刚，则英雄莫敌。",
	"#twrouke2": "务崇宽惠，顺天命以行诛。",
	"#tw_zhanghong:die": "惟愿主公从善如流，老臣去矣……",
	"#twlijian1": "陛下欲复昔日桓公之事乎？",
	"#twlijian2": "君者当御贤于后，安可校勇于猛兽！",
	"#twchungang1": "陛下若此，天下何以观之！",
	"#twchungang2": "偏听谄谀之言，此为万民所仰之君乎？",
	"#tw_zhangzhao:die": "哼哼！此皆老臣罪责，陛下岂会有过……",
	"#twhuiyuan1": "起渤海之兵，襄吾兄成事！",
	"#twhuiyuan2": "发一州之力，随手足之势！",
	"#twshoushou1": "此印既授，吾自当收之！",
	"#twshoushou2": "本初虽已示弱，此仇亦不能饶！",
	"#tw_gongsunfan:die": "公孙氏之业，终付之一炬……",
	"#twzhiqu1": "八百之众，哼，须臾可灭！",
	"#twzhiqu2": "此战首功，当由我取之！",
	"#twxianfeng1": "吾领万余白马，可堪此战先锋！",
	"#twxianfeng2": "白马先发，敌不攻而散！",
	"#tw_yangang:die": "诸将，冲锋！呃啊！",
	"#twxuechang1": "风尘难掩忠魂血，杀尽宦祸不得偿！",
	"#twxuechang2": "霜刃绚练，血舞婆娑。",
	"#twduoren1": "便以汝血，封汝之刀！",
	"#twduoren2": "血婆娑之剑，从不会沾无辜之血。",
	"#xia_xiahouzie:die": "祖父，紫萼不能为您昭雪了……",
	"#twyanshi1": "当以贼血，污此白刃！",
	"#twyanshi2": "骨肉至亲，血脉相连。",
	"#twrenchou1": "禄福夜雪白，都亭朝霞红！",
	"#twrenchou2": "塞亡父之冤魂，血三弟之永恨！",
	"#xia_zhaoe:die": "乞就刑戮，肃明王法……",
	"#twkaizeng1": "此心唯念天下之士，不较细软锱铢！",
	"#twkaizeng2": "千金散尽何须虑，但求天下俱欢颜！",
	"#twyangming1": "善名高布凌霄阙，仁德始铸黄金台！",
	"#twyangming2": "失千金之利，得万人之心！",
	"#xia_lusu:die": "人心不足，巴蛇吞象……",
	"#twliexi1": "短兵强击，贯汝心扉！",
	"#twliexi2": "性刚情烈，目不容奸！",
	"#twshezhong1": "此乃吾之私怨，与汝等何干？！",
	"#twshezhong2": "拦吾去路者，下场有如此贼！",
	"#xia_dianwei:die": "少智无谋，空负此身勇武……",
	"#twbingde1": "秉德纯懿，志行忠方。",
	"#twbingde2": "慎所与，节所偏，德毕迩矣。",
	"#twqingtao1": "君子当如滔流，循道而不失其行。",
	"#twqingtao2": "探赜索隐，钩深致远。日月在躬，隐之弥曜。",
	"#tw_bingyuan:die": "人能弘道，非道弘人……",
	"#twjuntun1": "屯安邑之地，慑山东之贼。",
	"#twjuntun2": "长安丰饶，当以军养军。",
	"#twxiongxi1": "凶兵厉袭，片瓦不存！",
	"#twxiongxi2": "尽起西凉狼兵，袭掠中原之地！",
	"#twxiafeng1": "穷奇凶戾，黠凤诡诈。",
	"#twxiafeng2": "鸾凤襄蛟，黠风殷狰。",
	"#tw_niufudongxie:die": "董公遗命，谁可继之……",
	"#twkunsi1": "豺狼虎兕雄壮，西园将校威风！",
	"#twkunsi2": "灵帝遗命，岂容尔等放肆？",
	"#tw_jianshuo:die": "郭胜，汝竟下此狠手！",
	"#twjichou1": "此危亡之时，当出此急谋。",
	"#twjichou2": "急筹布画，运策捭阖。",
	"#twjichou3": "事急从权，待吾稍作思量。",
	"#twjilun1": "时移不移，违天之祥也。",
	"#twjilun2": "民望不因，违人之咎也。",
	"#twxiongzheng1": "凶年荒岁，当兴乱自保！",
	"#twxiongzheng2": "天下大势，分分合合。",
	"#twluannian1": "西凉男儿，怀天下之志！",
	"#twluannian2": "金戈铁马，争乱世之雄！",
	"#tw_mateng:die": "皇叔，剩下的就靠你了……",
	"#twmutao1": "董贼暴乱，天下定当奋节讨之！",
	"#twmutao2": "募州郡义士，讨祸国逆贼！",
	"#twyimou1": "今畜士众之力，据其要害，贼可破之。",
	"#twyimou2": "泰然若定，攻敌自溃！",
	"#twzhuidu1": "到了阴司地府，你们也别想好过！",
	"#twzhuidu2": "髡头墨面，杀人诛心。",
	"#twshigong1": "冀州安定，此司空之功也……",
	"#twshigong2": "妾当自缚，以示诚心。",
	"#tw_liufuren:die": "害人终害己，最毒妇人心……",
	"#twjiekuang1": "昔汉帝安疆之恩，今当竭力以报。",
	"#twjiekuang2": "发兵援汉，以示竭忠之心。",
	"#twneirao1": "家破父亡，请留汉土。",
	"#twneirao2": "虚国匡汉，无力安家。",
	"#tw_yufuluo:die": "胡马依北风，越鸟巢南枝……",
	"#twqingkou1": "哈哈哈哈，鼠辈岂能当我大汉雄师？",
	"#twqingkou2": "凛凛汉将，岂畏江东鼠辈？",
	"#tw_fengxí:die": "陛下，速退白帝……",
	"#twdingzhen1": "招抚流民，兴复县邑。",
	"#twdingzhen2": "容民畜众，群羌归土。",
	"#twyouye1": "筑城西疆，开万代太平。",
	"#twyouye2": "镇边戍卫，许万民攸业。",
	"#tw_zhangji:die": "恨不见四海肃眘，羌胡徕服……",
	"#twfenwu1": "合围夷道，兵困吴贼！",
	"#twfenwu2": "纵兵摧城，奋武破敌！",
	"#tw_zhangnan:die": "骨埋吴地，魂归汉土……",
	"#twfupan1": "胜者为王，吾等……无话可说……",
	"#twfupan2": "此为吾等，复兴匈奴之良机！",
	"#twfupan3": "今乱平阳之地，汉人如何可防？",
	"#tw_huchuquan:die": "久困汉庭，无力再叛……",
	"#twjiaohua1": "教民崇化，以定南疆。",
	"#twjiaohua2": "知礼数，崇王化，则民不复叛矣。",
	"#twkujian1": "吾之所言，皆为公之大业。",
	"#twkujian2": "明公虽奕世克昌，未若有周之盛。",
	"#twkujian3": "公岂徒有纳谏之名乎？",
	"#twruilian1": "公若擅进庸肆，必失民心！",
	"#twruilian2": "外敛虚进之势，内减弊民之政。",
	"#twfujian1": "得此宝剑，如虎添翼！",
	"#twfujian2": "丞相至宝，汝岂配用之？啊！……",
	"#twjianwei1": "小小匹夫，可否闻长坂剑神之名号？",
	"#twjianwei2": "此剑吹毛得过，削铁如泥。",
	"#tw_xiahouen:die": "长坂剑神，也陨落了……",
	"#twtanfeng1": "探敌薄防之地，夺敌不备之间。",
	"#twtanfeng2": "探锋之锐，以待进取之机。",
	"#tw_xiahoushang:die": "陛下垂怜至此，臣纵死无憾……",
	"#twxiawei1": "既闻仲帝威名，还不速速归降！",
	"#twxiawei2": "仲朝国土，岂容贼军放肆！",
	"#twqiongji1": "我技虽穷，势不可衰！",
	"#twqiongji2": "战在其势，何妨技穷？",
	"#tw_qiaorui:die": "曹贼……安敢犯仲国之威……",
	"#twgongge1": "弓弩并射难近其身，若退又恐难安己命！",
	"#twgongge2": "既已决心反之，当速擒吕布以溃其兵士！",
	"#twgongge3": "今行至如此，唯殊死一搏！",
	"#tw_haomeng:die": "反复小儿！汝竟临阵倒戈……",
	"#twsuizheng1": "续得将军器重，愿随将军出征！",
	"#twsuizheng2": "将军莫慌，万事有吾！",
	"#twsuizheng3": "吾与将军有亲，哼！尔等岂可与我相比！",
	"#twtuidao1": "将军大势已去，续无可奈何啊。",
	"#twtuidao2": "续投明主，还望将军勿怪才是。",
	"#tw_weixu:die": "颜良小儿，竟敢杀我同伴，看我为其……啊！",
	"#twjiange1": "纵剑为舞，击缶而歌！",
	"#twjiange2": "辞亲历山野，仗剑唱大风！",
	"#twxiawang1": "天下兴亡，侠客当为之己任。",
	"#twxiawang2": "隐居江湖之远，敢争天下之先！",
	"#xia_xushu:die": "天下为公……",
	"#twyulong1": "三尺青锋，为君驭六龙，定九州！",
	"#twyulong2": "十年砺剑，当率千军之众，堪万夫之雄！",
	"#twjianming1": "弹剑作谱，鸣之铮铮。",
	"#twjianming2": "剑鸣凄凄，穿心刺骨。",
	"#xia_wangyue:die": "汉室中兴，不系于吾一人……",
	"#twzhenhu1": "戟出势如虎，百兽尽皆服！",
	"#twzhenhu2": "横戟冲阵，敌纵为猛虎凶豺，亦不敢前！",
	"#twlvren1": "坚甲利刃，破之如鲁缟！",
	"#twlvren2": "攻城破阵，如履平地！",
	"#xia_liyàn:die": "戾气入髓，不可再起杀心……",
	"#twchaofeng1": "枪出惊百鸟，技现震诸雄。",
	"#twchaofeng2": "出如鸾凤高翱，收若百鸟归林。",
	"#twchuanshu1": "此术集百家之法，当传万世。",
	"#twchuanshu2": "某虽无名于世，此术可传之万年。",
	"#xia_tongyuan:die": "隐居山水，空老病榻……",
	"#twxingzhui1": "中宫黯弱，紫宫当明。",
	"#twxingzhui2": "星坠如雨，月掩轩辕。",
	"#twjuchen1": "流沙聚散，黄巾浮沉。",
	"#twjuchen2": "积土为台，聚尘为砂。",
	"#tw_zhangning:die": "风过烟尘散，雨罢雷音绝……",
	"#zniaoxiang1": "此战，必是有死无生！",
	"#zniaoxiang2": "抢占先机，占尽优势！",
	"#bingyi_xin_guyong1": "志爱公利，道德纯备。",
	"#bingyi_xin_guyong2": "秉持吾志，一心为公。",
	"#tw_chendong:die": "杀身为主，死而无憾……",
	"#jiefan_re_handang1": "援军已至，看你们往哪里逃！",
	"#jiefan_re_handang2": "长驱直入，迎刃而解。",
	"#zhangming1": "心怀远志，何愁声名不彰！",
	"#zhangming2": "从今始学，成为有用之才！",
	"#shengxi_feiyi1": "利治小之宜，秉居静之理。",
	"#shengxi_feiyi2": "外却骆谷之师，内保宁缉之实。",
	"#twzhengjian1": "兵民协力，不日定可竣工！",
	"#twzhengjian2": "再不竣工，教你尸骨来填！",
	"#twzhongchi1": "徒增民怨，兴有负诸公……",
	"#twzhongchi2": "昔日若听诸位之言，何有今日之果……",
	"#tw_puyangxing:die": "纳馋结党，皆是吾之过矣……",
	"#twzhenxi1": "戮胡首领，捣其王廷！",
	"#twzhenxi2": "震疆扫寇，袭贼平戎！",
	"#twyangshi1": "扬师北疆，剪覆胡奴！",
	"#twyangshi2": "陈兵百万，慑敌心胆！",
	"#tw_tianyu:die": "钟鸣漏尽，夜行不休……",
	"#zhenshan1": "看我如何以无用之力换己所需，哈哈哈！",
	"#zhenshan2": "民不足食，何以养军？",
	"#old_quancong:die": "儿啊，好好报答吴王知遇之恩……",
	"#twdianyi1": "旧仪废弛，兴造制度。",
	"#twdianyi2": "礼仪卒度，笑语卒获。",
	"#twyingji1": "辩适于世，论合于时。",
	"#twyingji2": "辩言出于口，不失思忖心。",
	"#twshanghe1": "今使海内回心，望风而愿治，皆明公之功也。",
	"#twshanghe2": "明公平定兵乱，使百姓可安，粲当奉觞以贺之。",
	"#tw_wangcan:die": "虽无铅刀用，庶几奋薄身……",
	"#twkaiji1": "力除秦汉之弊，方可治化复兴。",
	"#twkaiji2": "约官实录，勿与百姓争利。",
	"#twshepan1": "遣五军案大道发还，贼望必喜而轻敌。",
	"#twshepan2": "以所获铠马驰环城，贼见必怒而失智。",
	"#tw_wangchang:die": "吾切至之言，望尔等引以为戒……",
	"#twfuzuan1": "望陛下听臣忠言，勿信资等无知之论。",
	"#twfuzuan2": "前朝王莽之乱，可为今事之鉴。",
	"#twchongqi1": "吾既身承宠遇，敢不为君分忧？",
	"#twchongqi2": "臣得君上垂青，已是此生之幸。",
	"#tw_caozhao:die": "虽极荣宠，亦有尽时……",
	"#twjingce1": "方策精详，有备无患。",
	"#twjingce2": "精兵拒敌，策守如山。",
	"#yuzhang1": "吾已料敌布防，蜀军休想进犯！",
	"#yuzhang2": "诸君依策行事，定保魏境无虞！",
	"#twfengji1": "蜂趋蚁附，皆为道来。",
	"#twfengji2": "蜂攒蚁集，皆为道往！",
	"#twyiju1": "鸱张蚁聚，为从天道！",
	"#twyiju2": "黄巾之道，苍天之示。",
	"#twbudao1": "得天之力，从天之道。",
	"#twbudao2": "黄天大道，泽及苍生。",
	"#tw_zhangmancheng:die": "天师，曼成尽力了……",
	"#twyujue1": "财物交足，官位任取。",
	"#twyujue2": "卖官鬻爵，取财之道。",
	"#twgezhi1": "改革旧制，保我汉室长存！",
	"#twgezhi2": "革除旧弊，方乃中兴！",
	"#tw_liuhong:die": "汉室中兴，还需尔等忠良……",
	"#twsidai1": "敌军疲乏，正是战机，随我杀！",
	"#twsidai2": "敌军无备，随我冲锋！",
	"#twjieyu1": "葭萌，蜀之咽喉，峻必竭力守之。",
	"#twjieyu2": "吾头可得，城不可得。",
	"#tw_huojun:die": "恨，不能与使君共成霸业……",
	"#twhanyu1": "霸起泰山，称雄东方！",
	"#twhanyu2": "乱贼何惧，霸自可御之！",
	"#twjuezhu1": "曹君速上马，洪自断后。",
	"#twjuezhu2": "天下可无洪，不可无君。",
	"#xinzhenjun1": "将怀其威，则镇其军。",
	"#xinzhenjun2": "治军之道，得之于严。",
	"#tw_yujin:die": "今即命归九泉，何颜……",
	"#cuijin1": "诸军速行，违者军法论处！",
	"#cuijin2": "快！贻误军机者，定斩不赦！",
	"#yuejiu:die": "哼，动手吧！",
	"#jintao1": "一雪前耻，誓报前仇！",
	"#jintao2": "量敌而进，直讨吴境！",
	"#wuban:die": "恨，杀不尽吴狗！",
	"#equan1": "哈哈哈哈哈哈，有此毒泉，大王尽可宽心。",
	"#equan2": "有此四泉足矣，何用刀兵？",
	"#manji1": "嗯~~不错，不错。",
	"#manji2": "哈哈哈哈哈哈，痛快！痛快！",
	"#duosidawang:die": "快快放箭！快快放箭！",
	"#beini1": "今日污无用清名，明朝自得新圣褒嘉。",
	"#beini2": "吾佐奉朝日暖旭，又何惮落月残辉？",
	"#dingfa1": "峻礼教之防，准五服以制罪。",
	"#dingfa2": "礼律并重，臧善否恶，宽简弼国。",
	"#jiachong:die": "此生从势忠命，此刻，只乞不获恶谥……",
	"#twmiaolve1": "智者通权达变，以解临近之难。",
	"#twmiaolve2": "依吾计而行，此患乃除耳。",
	"#twyingjia1": "行非常之事，乃有非常之功，愿将军三思。",
	"#twyingjia2": "将军今留匡弼，事势不便，惟移驾幸许耳。",
	"#tw_dongzhao:die": "为曹公助画方略，实昭之幸也……",
	"#twdanfa1": "取五灵三使之药，炼九光七曜之丹。",
	"#twdanfa2": "云液踊跃成雪霜，流珠之英能延年。",
	"#twlingbao1": "洞明于至道，俯弘于世教。",
	"#twlingbao2": "凝神太虚镜，北冥探玄珠。",
	"#twsidao1": "执吾法器，以司正道。",
	"#twsidao2": "内修道法，外需宝器。",
	"#tw_gexuan:die": "金丹难成，大道难修……",
	"#zongkui_tw_beimihu1": "不要抵抗，接受我的操纵吧。",
	"#zongkui_tw_beimihu2": "当我的傀儡，你将受益良多。",
	"#guju_tw_beimihu1": "你还没有见过真正的恐惧。",
	"#guju_tw_beimihu2": "这些，你就感到害怕了吗？",
	"#baijia_tw_beimihu1": "没有人能阻止我的觉醒。",
	"#baijia_tw_beimihu2": "哼哼哼……这才是我的真面目。",
	"#tw_beimihu:die": "鬼道破灭，我有何寄托？",
	"#chijie": "按照女王的命令，选择目标吧！",
	"#waishi1": "贵国的繁荣，在下都看到了。",
	"#waishi2": "希望我们两国，可以世代修好。",
	"#renshe1": "无论风雨再大，都无法阻挡我的脚步。",
	"#renshe2": "一定不能辜负女王的期望！",
	"#nashime:die": "请把这身残躯，带回我的家乡……",
	"#cangjia1": "满腹韬略，说与谁闻？",
	"#cangjia2": "明珠暗投，乃至于此。",
	"#cangjia3": "唉，空有经纬之才，却无施展之地。",
	"#cangjia4": "非吾才智不足，实乃时运不济。",
	"#duohui1": "为使须有辩才，正实非良选。",
	"#duohui2": "愿为益州守于内，不欲辩于外。",
	"#yueyuan1": "凤非梧不栖，士非主不依。",
	"#yueyuan2": "刘璋暗弱，士民不附，此将军之机也。",
	"#tw_yj_fazheng:die": "将军今若不取，必为他人所图。",
	"#twxiongjun1": "凶兵愤戾，尽诛长安之民！",
	"#twxiongjun2": "继董公之命，逞凶历之兵！",
	"#tw_jiangji:die": "洛水之誓，言犹在耳……咳咳咳……",
	"#tw_baoxin:die": "区区黄巾流寇，如何挡我？呃啊……",
	"#twluanlve1": "合兵寇河内，聚众掠太原。",
	"#twluanlve2": "联白波之众，掠河东之地。",
	"#tw_liwei:die": "安南重任，万不可轻之……",
	"#tw_yanxiang:die": "若遇明主，或可青史留名……",
	"#tw_fanchou:die": "唉，稚然疑心，甚重……",
	"#liuli_daxiaoqiao1": "不懂得怜香惜玉么~",
	"#liuli_daxiaoqiao2": "呵呵，交给你啦~",
	"#twfeifu1": "此亦久矣，其能复几！",
	"#twfeifu2": "以侯归第？终败于其！",
	"#twzhian1": "此等蝼蚁不除，必溃千丈之堤！",
	"#twzhian2": "尔等权贵贪赃枉法，岂可轻饶？！",
	"#twzhian3": "目无禁法，勿问贵贱依律棒杀！",
	"#bmcanshi_tw_beimihu1": "此患不足为惧，可蚕食而尽。",
	"#bmcanshi_tw_beimihu2": "小则蚕食，大则溃坝。",
	"#twkuimu1": "孤以一目穷极九州，更何须它哉！",
	"#twkuimu2": "世人皆曰天意浩渺，于孤不过一目可窥。"
};
// character/tw/sort.js
var characterSort = {
	extra_tw: ["tw_shen_guanyu", "tw_shen_lvmeng"],
	tw_sp: [
		"tw_zhenji",
		"tw_yj_fazheng",
		"tw_zhangyun",
		"tw_simashi",
		"tw_qiaozhou",
		"old_jiakui",
		"tw_jsp_guanyu",
		"tw_mazhong",
		"simafu",
		"tw_fuwan",
		"tw_yujin",
		"tw_zhaoxiang",
		"tw_hucheer",
		"tw_mayunlu",
		"tw_re_caohong",
		"tw_furong",
		"tw_yangyi",
		"tw_daxiaoqiao",
		"tw_dengzhi",
		"tw_fanchou",
		"tw_haomeng",
		"tw_qiaorui",
		"tw_weixu",
		"tw_dengzhi",
		"tw_yangyi",
		"tw_baosanniang",
		"tw_yj_dongzhuo"
	],
	tw_canghai_gui: [
		"tw_liuhong",
		"tw_hejin",
		"tw_caozhao",
		"tw_yuantan",
		"tw_wangchang"
	],
	tw_canghai_zun: [
		"tw_zhanghong",
		"tw_zhangzhao",
		"tw_zhangji",
		"tw_tianyu",
		"tw_jiangji"
	],
	tw_canghai_ye: [
		"tw_gexuan",
		"tw_zhugejun",
		"tw_bingyuan"
	],
	tw_canghai_jie: [
		"tw_zhangmancheng",
		"tw_yufuluo",
		"duosidawang",
		"tw_zangba"
	],
	tw_canghai_xiang: ["tw_liufuren", "tw_zhangning"],
	tw_canghai_ge: [
		"tw_yanliang",
		"tw_wenchou",
		"tw_jiling",
		"tw_mateng",
		"tw_baoxin",
		"tw_xiahoushang",
		"tw_niujin",
		"wuban"
	],
	tw_canghai_fu: [
		"tw_dongzhao",
		"jiachong",
		"tw_xiahouen",
		"tw_yanxiang",
		"tw_puyangxing",
		"tw_liwei"
	],
	tw_canghai_san: [
		"tw_gongsunfan",
		"tw_yangang",
		"tw_niufudongxie",
		"tw_jianshuo",
		"tw_huchuquan",
		"yuejiu"
	],
	tw_canghai_yi: ["licuilianzhaoquanding"],
	tw_canghai_sha: [
		"tw_huojun",
		"tw_zhangnan",
		"tw_fengxí"
	],
	tw_yunchouzhi: [
		"tw_wangcan",
		"tw_bianfuren",
		"tw_feiyi",
		"tw_chenzhen",
		"tw_xunchen"
	],
	tw_yunchouxin: [
		"tw_wangling",
		"tw_wujing",
		"tw_zhouchu"
	],
	tw_yunchouren: [
		"tw_liuzhang",
		"tw_xujing",
		"tw_qiaogong"
	],
	tw_yunchouyong: [
		"tw_zongyu",
		"tw_chendong",
		"tw_sunyi"
	],
	tw_yunchouyan: ["tw_jiangqing", "tw_huangfusong"],
	tw_sbcharacter: [
		"tw_sb_sp_zhugeliang",
		"tw_sb_caopi",
		"tw_sb_xiahoudun",
		"tw_sb_yl_luzhi"
	],
	tw_bingshi: ["tw_pot_huanjie", "tw_pot_sunchen"],
	tw_swordsman: [
		"xia_yuzhenzi",
		"xia_shie",
		"xia_shitao",
		"xia_guanyu",
		"xia_liubei",
		"xia_xiahousone",
		"xia_xiahoudun",
		"xia_zhangwei",
		"xia_xushu",
		"xia_wangyue",
		"xia_liyàn",
		"xia_tongyuan",
		"xia_lusu",
		"xia_dianwei",
		"xia_zhaoe",
		"xia_xiahouzie"
	],
	tw_beiding: [
		"huan_luxun",
		"huan_liushan",
		"huan_zhugeliang",
		"huan_jiangwei",
		"huan_zhanghe",
		"huan_zhugeguo",
		"huan_weiyan",
		"huan_simayi",
		"huan_zhaoyun"
	],
	tw_weiang: [
		"huan_liufeng",
		"huan_caoang",
		"huan_huanggai",
		"huan_dingshangwan",
		"huan_dianwei",
		"huan_caopi",
		"huan_caozhi",
		"huan_caochong"
	],
	tw_bawang: [
		"huan_sunce",
		"huan_daqiao",
		"huan_zhouyu",
		"huan_xiaoqiao",
		"huan_fazheng"
	],
	tw_jsrg: [
		"tw_jsrg_wangyun",
		"tw_jsrg_hejin",
		"tw_jsrg_caocao",
		"tw_jsrg_huangfusong",
		"tw_jsrg_sunjian",
		"tw_jsrg_liubei"
	],
	tw_mobile: [
		"nashime",
		"tw_lingju",
		"tw_beimihu",
		"tw_zhugeguo",
		"tw_yj_zhanghe"
	],
	tw_standard: ["tw_zhangfei"],
	tw_shenhua_yin: ["tw_yl_luzhi"],
	tw_shenhua_lei: ["tw_guanqiujian"],
	tw_yijiang1: ["tw_re_fazheng"],
	tw_yijiang2: [
		"tw_chengpu",
		"tw_madai",
		"tw_handang"
	],
	tw_yijiang3: ["tw_fuhuanghou", "tw_guohuai"],
	tw_yijiang4: [
		"tw_sunluban",
		"tw_guyong",
		"tw_jushou"
	],
	tw_yijiang5: [
		"tw_zhuzhi",
		"tw_caoxiu",
		"old_quancong"
	],
	tw_yijiang7: ["tw_xuezong"],
	tw_yijiang: [
		"tw_caoang",
		"tw_caohong",
		"tw_zumao",
		"tw_dingfeng",
		"tw_maliang",
		"tw_xiahouba"
	],
	tw_english: ["kaisa"],
	tw_sxrm: [
		"tw_sxrm_huatuo",
		"tw_sxrm_liubei",
		"tw_sxrm_caocao",
		"tw_sxrm_fuhuanghou"
	],
	tw_waitingforsort: []
};
var characterSortTranslate = {
	tw_sp: "海外服·SP",
	tw_canghai_gui: "沧海遗珠·天潢贵胄",
	tw_canghai_zun: "沧海遗珠·折冲樽俎",
	tw_canghai_ye: "沧海遗珠·孤鸿翔野",
	tw_canghai_jie: "沧海遗珠·草莽豪杰",
	tw_canghai_xiang: "沧海遗珠·瘗玉埋香",
	tw_canghai_ge: "沧海遗珠·金戈铁马",
	tw_canghai_fu: "沧海遗珠·附骥攀鳞",
	tw_canghai_san: "沧海遗珠·鸦军散勇",
	tw_canghai_yi: "沧海遗珠·遗珠拾贝",
	tw_canghai_sha: "沧海遗珠·沙场点兵",
	tw_mobile: "海外服·稀有专属",
	tw_yunchouzhi: "运筹帷幄·智",
	tw_yunchouxin: "运筹帷幄·信",
	tw_yunchouren: "运筹帷幄·仁",
	tw_yunchouyong: "运筹帷幄·勇",
	tw_yunchouyan: "运筹帷幄·严",
	tw_sbcharacter: "海外服·谋攻篇",
	tw_bingshi: "海外服·兵势篇",
	tw_swordsman: "海外服·武侠篇",
	tw_beiding: "海外服·北定中原",
	tw_weiang: "海外服·魏昂龙兴",
	tw_bawang: "海外服·霸王问鼎",
	tw_jsrg: "海外服·江山如故",
	tw_standard: "海外服异构·标准包",
	tw_shenhua_yin: "海外服异构·难知如阴",
	tw_shenhua_lei: "海外服异构·动如雷霆",
	tw_yijiang1: "海外服异构·将1",
	tw_yijiang2: "海外服异构·将2",
	tw_yijiang3: "海外服异构·将3",
	tw_yijiang4: "海外服异构·将4",
	tw_yijiang5: "海外服异构·将5",
	tw_yijiang7: "海外服异构·原7",
	tw_yijiang: "一将成名TW",
	tw_english: "英文版",
	tw_waitingforsort: "等待分包",
	extra_tw: "海外服异构·神将",
	tw_sxrm: "海外服·蚀心入魔"
};
// character/tw/index.js
game.import("character", function() {
	return {
		name: "tw",
		connect: true,
		character: { ...characters },
		characterSort: { tw: characterSort },
		characterFilter: { ...characterFilters },
		characterTitle: { ...characterTitle_default },
		dynamicTranslate: { ...dynamicTranslates },
		characterIntro: { ...characterIntro },
		characterSubstitute: {
			huan_zhugeliang: [["huan_zhugeliang_shadow", []]],
			huan_caoang: [["huan_caoang_shadow", []]],
			huan_sunce: [["huan_sunce_shadow", []]],
			tw_sb_sp_zhugeliang: [["sb_zhugeliang", []]]
		},
		card: { ...cards },
		skill: { ...skills },
		perfectPair: { ...perfectPairs_default },
		translate: {
			...translates,
			...voices_default,
			...characterSortTranslate
		},
		pinyins: { ...pinyins }
	};
});
