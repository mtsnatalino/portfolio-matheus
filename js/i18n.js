import { PROFILE } from './config.js';
const dict = {
  "nav.about": {
    "pt": "Sobre",
    "en": "About"
  },
  "nav.what": {
    "pt": "O que eu faço",
    "en": "What I do"
  },
  "nav.projects": {
    "pt": "Projetos",
    "en": "Projects"
  },
  "nav.articles": {
    "pt": "Artigos",
    "en": "Articles"
  },
  "nav.contact": {
    "pt": "Contato",
    "en": "Contact"
  },
  "hero.greet": {
    "pt": "Olá! Eu sou",
    "en": "Hello! I am"
  },
  "about.tag": {
    "pt": "Sobre mim",
    "en": "About me"
  },
  "about.text": PROFILE.about,
  "services.t1": {
    "pt": "O",
    "en": "What"
  },
  "services.t2": {
    "pt": "que",
    "en": "I"
  },
  "services.t3": {
    "pt": "eu",
    "en": "work"
  },
  "services.t4": {
    "pt": "faço",
    "en": "on"
  },
  "career.t1": {
    "pt": "Minha carreira",
    "en": "My career"
  },
  "career.t2": {
    "pt": "experiência",
    "en": "experience"
  },
  "edu.title": {
    "pt": "Formação acadêmica",
    "en": "Education"
  },
  "credentials.title": {
    "pt": "Certificações & credenciais",
    "en": "Certifications & credentials"
  },
  "projects.my": {
    "pt": "Meus",
    "en": "My"
  },
  "projects.title": {
    "pt": "Projetos",
    "en": "Projects"
  },
  "articles.title": {
    "pt": "Artigos & publicações",
    "en": "Articles & publications"
  },
  "articles.sub": {
    "pt": "AWS Builder Center",
    "en": "AWS Builder Center"
  },
  "duel.kicker": {
    "pt": "Minha área de atuação",
    "en": "My focus"
  },
  "duel.sub": {
    "pt": "Conectando soluções em nuvem e inteligência de dados.",
    "en": "Connecting cloud solutions and data intelligence."
  },
  "duel.left": {
    "pt": "Atendimento digital",
    "en": "Digital customer service"
  },
  "duel.right": {
    "pt": "Data Analytics",
    "en": "Data Analytics"
  },
  "duel.note": {
    "pt": "Projetos práticos com Amazon Connect, Python e análise de dados.",
    "en": "Hands-on projects with Amazon Connect, Python and data analytics."
  },
  "automation": {
    "pt": "Data",
    "en": "Data"
  },
  "stack.title": {
    "pt": "Competências técnicas",
    "en": "Technical skills"
  },
  "stack.sub": {
    "pt": "Stack & ferramentas",
    "en": "Stack & tools"
  },
  "contact.title": {
    "pt": "Vamos conversar",
    "en": "Let’s talk"
  },
  "languages": {
    "pt": "Português nativo · Inglês: leitura intermediária, conversação em desenvolvimento.",
    "en": "Native Portuguese · English: intermediate reading, conversational skills in development."
  },
  "availability": {
    "pt": "Aberto a oportunidades profissionais nacionais e internacionais.",
    "en": "Open to professional opportunities in Brazil and internationally."
  },
  "footer.credits": {
    "pt": "Créditos do modelo 3D",
    "en": "3D model credits"
  },
  "footer.model": {
    "pt": "Modelo 3D",
    "en": "3D model"
  },
  "footer.byAuthor": {
    "pt": "por",
    "en": "by"
  },
  "footer.modified": {
    "pt": "modificado",
    "en": "modified"
  }
};
export const I18N = Object.fromEntries(['pt','en'].map(lang=>[lang,Object.fromEntries(Object.entries(dict).map(([key,value])=>[key,value[lang]]))]));
I18N.pt['about.text']=PROFILE.about.pt; I18N.en['about.text']=PROFILE.about.en;
