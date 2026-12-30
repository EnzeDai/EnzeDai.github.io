// The site is static. Edit this file, then run node _source/build.mjs from the repository root.
export const site = {
  name: 'Enze Dai',
  url: 'https://enzedai.github.io',
  email: 'Enze.Dai@monash.edu',
  github: 'https://github.com/EnzeDai',
  scholar: 'https://scholar.google.com/citations?user=wLhS8NgAAAAJ&hl=en',
  monash: 'https://www.monash.edu/',
  // Set to an empty string to disable the visitor map and all counter requests.
  visitEndpoint: 'https://enze-dai-visit-counts.frontier-research202.chatgpt.site/api/visits',
  previewOrigin: '',
  featured: ['twinfuzz', 'wingmuzz'],
  showSamples: false
};

export const papers = [
  {
    id: 'tango', venue: 'TDSC', rank: 'CCF-A', year: 2026, doi: '10.1109/TDSC.2026.3737210',
    journal: 'IEEE Transactions on Dependable and Secure Computing', pages: '1--15',
    title: 'It Takes Two to Tango: Exposing Interoperability Oriented Vulnerabilities in EV Charging',
    authors: 'Enze Dai, Xian Li, Zongyu Ling, Xiaogang Zhu, Xi Xiao, Tianqing Zhu, Sheng Wen, Yang Xiang'
  },
  {
    id: 'malivd', venue: 'TIFS', rank: 'CCF-A', year: 2026, doi: '10.1109/TIFS.2026.3681191',
    journal: 'IEEE Transactions on Information Forensics and Security', volume: '21', pages: '4291--4304',
    title: 'MaliVD: Source Code Vulnerability Localization via Attention-Based Multi-Modal Learning',
    authors: 'Enze Dai, Shuo Wang, Xi Xiao, Qing Li, Sheng Wen, Tianqing Zhu'
  },
  {
    id: 'twinfuzz', venue: 'AAAI', rank: 'CCF-A', year: 2026, doi: '10.1609/aaai.v40i44.41063',
    journal: 'Proceedings of the AAAI Conference on Artificial Intelligence', volume: '40', number: '44', pages: '37314--37322',
    fulltext: 'https://ojs.aaai.org/index.php/AAAI/article/download/41063/45024',
    title: 'TwinFuzz: Dual-Model Fuzzing for Robustness Generalization in Deep Learning',
    authors: 'Enze Dai, Wentao Mo, Kun Hu, Xiaogang Zhu, Xi Xiao, Sheng Wen, Shaohua Wang, Yang Xiang'
  },
  {
    id: 'wingmuzz', venue: 'ASE', rank: 'CCF-A', year: 2025, doi: '10.1109/ASE63991.2025.00212',
    booktitle: '2025 40th IEEE/ACM International Conference on Automated Software Engineering (ASE)', pages: '2580--2592',
    title: 'WingMuzz: Blackbox Testing of IoT Protocols via Two-dimensional Fuzzing Schedule',
    authors: 'Xiaogang Zhu*, Enze Dai*, Xiaotao Feng, Shaohua Wang, Xin Xia, Sheng Wen, Kwok-Yan Lam, Yang Xiang',
    pdf: 'a-25-ASE-wingmuzz.pdf', award: 'ACM SIGSOFT Distinguished Paper Award'
  }
];

export const news = [
  ['2025-11','twinfuzz','TwinFuzz was accepted at AAAI 2026 in Singapore.', 'TwinFuzz 被 AAAI 2026（新加坡）接收。'],
  ['2025-11','wingmuzz','WingMuzz won an ACM SIGSOFT Distinguished Paper Award at ASE 2025.', 'WingMuzz 荣获 ASE 2025 的 ACM SIGSOFT 杰出论文奖。'],
  ['2025-09','wingmuzz','WingMuzz was accepted at ASE 2025 in Seoul.', 'WingMuzz 被 ASE 2025（首尔）接收。']
];

const yang = '<a href="https://nsclab.org/yang/">Yang Xiang</a>';
const aldeida = '<a href="https://research.monash.edu/en/persons/aldeida-aleti/">Aldeida Aleti</a>';
const sheng = '<a href="https://experts.swinburne.edu.au/3615-sheng-wen">Sheng Wen</a>';
const xiaogang = '<a href="https://researchers.adelaide.edu.au/profile/xiaogang.zhu">Xiaogang Zhu</a>';
export const introduction = {
  en: [
    `I am a Ph.D. candidate in Computer Science at <a href="${site.monash}">Monash University</a>, supervised by Prof. ${yang} and Prof. ${aldeida}.`,
    'My research spans <strong>fuzzing</strong> and <strong>agentic AI</strong>. I study the foundations of protocol fuzzing, harness engineering for AI agents, and agent safety.'
  ],
  zh: [
    `我在<a href="${site.monash}">蒙纳士大学</a>攻读计算机科学博士学位，导师是 ${yang} 教授和 ${aldeida} 教授。`,
    '我的研究方向是<strong>模糊测试</strong>与<strong>智能体 AI</strong>，具体包括协议模糊测试、模糊测试理论，以及智能体的运行环境工程与安全问题。'
  ]
};
export const biography = {
  en: [
    `I’m Enze Dai, also known as Orlando. I’m a Ph.D. candidate in Computer Science at Monash University, supervised by Prof. ${yang} (IEEE Fellow) and Prof. ${aldeida}.`,
    `I spent two years doing research at Swinburne University of Technology with Prof. ${yang}, ${sheng}, and ${xiaogang} (ARC DECRA Fellow). I then followed Prof. Xiang to Monash to continue my Ph.D.`,
    'Before that, I earned my bachelor’s degree at Central South University and my master’s degree at Tsinghua University.'
  ],
  zh: [
    `你好，我是 Enze Dai，也可以叫我 Orlando。我在蒙纳士大学攻读计算机科学博士学位，导师是 ${yang} 教授（IEEE Fellow）和 ${aldeida} 教授。`,
    `此前，我在斯威本科技大学做了两年研究，跟随 ${yang} 教授、${sheng} 和 ${xiaogang}（ARC DECRA Fellow）学习，后来随 Yang Xiang 教授来到蒙纳士大学继续攻读博士学位。`,
    '我的本科和硕士分别就读于中南大学和清华大学。'
  ]
};

export const experience = [
  {
    id: 'education', name: ['Education','教育经历'],
    rows: [
      ['Monash University','Ph.D. candidate in Computer Science','蒙纳士大学','计算机科学，博士在读'],
      ['Tsinghua University','M.Eng. in Computer Engineering','清华大学','计算机工程，工程硕士'],
      ['Central South University','B.Eng. in Electronic Information Engineering','中南大学','电子信息工程，工学学士']
    ]
  },
  {
    id: 'award', name: ['Awards','获奖情况'],
    rows: [
      ['ACM SIGSOFT Distinguished Paper Award', 'ASE 2025 · Top 2%', 'ACM SIGSOFT 杰出论文奖', 'ASE 2025 · 前 2%'],
      ['Outstanding Master’s Thesis Award','Tsinghua University · Top 5%', '优秀硕士学位论文奖','清华大学 · 前 5%'],
      ['Postgraduate Research Award (SUPRA)','Swinburne University of Technology', '研究生科研奖学金（SUPRA）','斯威本科技大学']
    ]
  },
  {
    id: 'internship', name: ['Internships','实习经历'],
    rows: [
      ['DiDi', 'Software Development Engineer, International Business Group','滴滴','国际化事业部，软件开发工程师'],
      ['Chaitin Tech @ Alibaba Cloud','Software Development Engineer, Cloud-Native Security', '长亭科技 @ 阿里云','云原生安全，软件开发工程师']
    ]
  },
  {
    id: 'services', name: ['Academic service','学术服务'],
    rows: [
      ['Journal reviewer','ACM Transactions on Software Engineering and Methodology (TOSEM), IEEE Transactions on Software Engineering (TSE)', '期刊审稿','ACM Transactions on Software Engineering and Methodology (TOSEM)、IEEE Transactions on Software Engineering (TSE)'],
      ['Conference reviewer','The ACM Web Conference (WWW)','会议审稿','The ACM Web Conference (WWW)'],
      ['Conference co-reviewer','USENIX Security, International Symposium on Software Testing and Analysis (ISSTA)','协助审稿','USENIX Security、International Symposium on Software Testing and Analysis (ISSTA)']
    ]
  }
];
