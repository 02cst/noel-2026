import * as THREE from 'three';
import {
  buildMaidNailong,
  buildGGBond,
  buildSmirkBramble,
  buildScreamBriar
} from './characters/heroesCoreA.js';
import {
  buildLoggerVick,
  buildQingUltraman,
  buildYellowDog,
  buildSpongeDoraemon
} from './characters/heroesCoreB.js';
import {
  buildEmperorPatrick,
  buildSuitCapybara,
  buildFloralPepe,
  buildBananaCat
} from './characters/heroesBonus.js';

/**
 * Complete 12-Character High-Precision True-3D Full-Body Blind-Box Roster
 * Zero flat 2D cutouts — every character is a complete 360-degree sculpted 3D model
 * with LatheGeometry bodies, fluted skirts, 3D accessories & curved UV costume/face textures.
 */

export const CHARACTER_ROSTER = [
  {
    id: 'nailong',
    name: '女仆猫耳奶龙',
    short: '女仆奶龙',
    builder: buildMaidNailong,
    quotes: ['我是奶龙！喵~', '主人圣诞快乐喵！', '女仆奶龙闪亮登场！', '今天也是甜度超标的一天']
  },
  {
    id: 'ggbond',
    name: '红帽猪猪侠',
    short: 'GG Bond',
    builder: buildGGBond,
    quotes: ['GG Bond 男神降临！', '童话里做英雄，圣诞送祝福', '猪猪侠觉得你很帅！', '超级棒棒糖警告！']
  },
  {
    id: 'xionger',
    name: '邪魅挑眉熊二',
    short: '挑眉熊二',
    builder: buildSmirkBramble,
    quotes: ['熊大！俺饿了！', '这眼神你顶得住吗？', '嘿嘿，圣诞蜂蜜归俺了', '熊二邪魅一笑']
  },
  {
    id: 'xiongda',
    name: '爆眼咆哮熊大',
    short: '爆眼熊大',
    builder: buildScreamBriar,
    quotes: ['光头强又来砍圣诞树啦！！', '啊啊啊眼珠子要掉出来了！', '震撼我一整年！！', '精神状态已进入咆哮期']
  },
  {
    id: 'guangtouqiang',
    name: '畸形大头光头强',
    short: '大头光头强',
    builder: buildLoggerVick,
    quotes: ['李老板又扣我圣诞奖金…', '熬夜加班后的精神状态', '头大身子小，烦恼全跑掉', '强哥凝视着你']
  },
  {
    id: 'ultraman',
    name: '清朝官服奥特曼',
    short: '大清奥特曼',
    builder: buildQingUltraman,
    quotes: ['大清光之巨人驾到！', '钦此：圣诞快乐，平身！', '你相信大清也有光吗？', '朝珠一戴，怪兽退散！']
  },
  {
    id: 'yellowdog',
    name: '大黑鼻胖黄狗',
    short: '大鼻黄狗',
    builder: buildYellowDog,
    quotes: ['就这？也就一般抽象吧', '大鼻头黄狗斜眼看你', '圣诞吃胖三斤预警', '懒得动，躺平过圣诞']
  },
  {
    id: 'doraemon',
    name: '方头海绵哆啦A梦',
    short: '方头哆啦',
    builder: buildSpongeDoraemon,
    quotes: ['我准备好了！(掏出竹蜻蜓)', '比奇堡四次元口袋！', '方头蓝胖子祝你圆润暴富', '哆啦海绵联动成功！']
  },
  {
    id: 'patrick',
    name: '龙袍海绵派大星',
    short: '龙袍派大星',
    builder: buildEmperorPatrick,
    quotes: ['朕宣布明天全国放假！', '皇上派大星御赐暴富', '虽然没脑子但我穿龙袍', '平身，赏圣诞大餐！']
  },
  {
    id: 'capybara',
    name: '西装橘子卡皮巴拉',
    short: '西装水豚',
    builder: buildSuitCapybara,
    quotes: ['卡皮巴拉：情绪极其稳定', '头顶大橘，万事大吉', '体面打工人绝不内耗', '松弛感拉满过圣诞']
  },
  {
    id: 'pepe',
    name: '大花袄绿头悲伤蛙',
    short: '花袄悲伤蛙',
    builder: buildFloralPepe,
    quotes: ['整件大花袄暖和过圣诞', '咱东北悲伤蛙必须排面', '虽然悲伤但花袄很喜庆', '时尚弄潮儿驾到！']
  },
  {
    id: 'bananacat',
    name: '圣诞墨镜香蕉猫',
    short: '墨镜香蕉猫',
    builder: buildBananaCat,
    quotes: ['墨镜一戴，谁都不爱', '香蕉猫祝你快乐 Happy Happy!', '圣诞酷猫在线营业', '不要焦绿，只要香蕉！']
  }
];

/**
 * Elegant Crystal Star Topper for Stage 1 (Bait / 唯美粒子)
 */
export function createElegantStarTopper() {
  const group = new THREE.Group();

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xfff3c4,
    emissive: 0xffc845,
    emissiveIntensity: 1.4,
    roughness: 0.12,
    metalness: 0.85
  });

  const oct1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), coreMat);
  oct1.scale.set(0.75, 1.35, 0.75);
  const oct2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), coreMat);
  oct2.rotation.z = Math.PI / 2;
  oct2.scale.set(0.75, 1.25, 0.75);
  const oct3 = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), coreMat);
  oct3.rotation.x = Math.PI / 2;
  oct3.scale.set(0.7, 1.15, 0.7);
  group.add(oct1, oct2, oct3);

  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffe699, transparent: true, opacity: 0.68 });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.014, 10, 64), ringMat);
  ring1.rotation.set(0.5, 0.4, 0);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.010, 10, 64), ringMat.clone());
  ring2.rotation.set(-0.6, 0.8, 0.4);
  group.add(ring1, ring2);

  group.userData.rings = [ring1, ring2];
  return group;
}

/**
 * Hero Topper Carousel holding all 12 complete multi-layer 3D sculpted characters + glowing neon halos.
 */
export function createHeroTopperCarousel(characterBundles) {
  const group = new THREE.Group();
  const heroSlots = [];

  for (let i = 0; i < characterBundles.length; i++) {
    const slot = new THREE.Group();
    for (const layer of characterBundles[i]) {
      const mesh = new THREE.Mesh(layer.geometry, layer.material);
      slot.add(mesh);
    }
    slot.scale.setScalar(1.55);
    slot.visible = i === 0;
    group.add(slot);
    heroSlots.push(slot);
  }

  const halo1 = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.020, 12, 64),
    new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.85 })
  );
  halo1.rotation.y = Math.PI / 2;
  group.add(halo1);

  const halo2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.06, 0.013, 10, 64),
    new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.62 })
  );
  halo2.rotation.set(0.55, 0.35, 0.2);
  group.add(halo2);

  group.userData.heroSlots = heroSlots;
  group.userData.halos = [halo1, halo2];
  return group;
}
