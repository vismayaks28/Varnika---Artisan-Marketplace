export const CRAFT_CATEGORY_MEDIA = {
  pottery: {
    image:
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=80',
    region: 'Jaipur, Khurja & Kutch',
    tagline: 'Wheel-thrown terracotta, blue pottery & wood-fired stoneware',
  },
  textiles: {
    image:
      'https://images.unsplash.com/photo-1714245145426-c8565109aa34?w=1000&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    region: 'Varanasi, Bhujodi & Pochampally',
    tagline: 'Handloom weaves, natural indigo & block-printed heritage fabrics',
  },
  decor: {
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80',
    region: 'Jodhpur, Moradabad & Saharanpur',
    tagline: 'Sculptural vessels, architectural accents & heirloom home objects',
  },
  woodwork: {
    image:
      'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=900&q=80',
    region: 'Saharanpur, Mysuru & Bastar',
    tagline: 'Hand-chiseled teak, rosewood inlay & traditional joinery',
  },
  metalwork: {
    image:
      'https://images.unsplash.com/photo-1653402320451-2d5debd7453a?w=1000&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    region: 'Moradabad, Swamimalai & Bastar',
    tagline: 'Hammered kansa bronze, etched brassware & Dhokra lost-wax casting',
  },
  jewelry: {
    image:
      'https://images.unsplash.com/photo-1639537437516-2eb20d813961?w=1000&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    region: 'Jaipur, Cuttack & Kolhapur',
    tagline: 'Hand-forged silver filigree, temple brass & natural stone adornment',
  },
  leather: {
    image:
      'https://plus.unsplash.com/premium_photo-1664353833832-b03ab1a002b0?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    region: 'Kolhapur, Shantiniketan & Jodhpur',
    tagline: 'Vegetable-tanned embossed leather goods & handcrafted footwear',
  },
  painting: {
    image:
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=900&q=80',
    region: 'Mithila, Raghurajpur & Udaipur',
    tagline: 'Madhubani, Pattachitra & Pichwai mineral-pigment storytelling',
  },
  basketry: {
    image:
      'https://images.unsplash.com/photo-1782835696484-cb003d463dcc?w=1000&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    region: 'Assam, Tripura & Sikki Bihar',
    tagline: 'Hand-plaited bamboo, cane, sabai grass & river reed weaves',
  },
  stonecraft: {
    image:
      'https://plus.unsplash.com/premium_photo-1679811673471-8677766eb6fb?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    region: 'Agra, Makrana & Mahabalipuram',
    tagline: 'Carved soapstone, Makrana marble & granite vessels',
  },
  other: {
    image:
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80',
    region: 'Across India',
    tagline: 'Small-batch regional crafts & studio editions',
  },
};

export function getCategoryMedia(categoryValue) {
  return CRAFT_CATEGORY_MEDIA[categoryValue] || CRAFT_CATEGORY_MEDIA.other;
}

/* Distinct, non-repeating showcase images for every individual page */
export const PAGE_SHOWCASE_IMAGES = {
  homeHeroArch:
    'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1000&q=85',
  homeStudioPhilosophy:
    'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?auto=format&fit=crop&w=900&q=85',
  buyerLogin:
    'https://images.unsplash.com/photo-1780736309282-7af387641534?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
  buyerRegister:
    'https://images.unsplash.com/photo-1631125915902-d8abe9225ff2?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
  sellerLogin:
    'https://plus.unsplash.com/premium_photo-1674638479152-3759be43f375?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
  sellerApply:
    'https://plus.unsplash.com/premium_photo-1672287578309-2a2115000688?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
  forgotPassword:
    'https://images.unsplash.com/photo-1763475945282-a5e1a1e189df?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
  aboutHero:
    'https://images.unsplash.com/photo-1506806732259-39c2d0268443?auto=format&fit=crop&w=1000&q=85',
  aboutWorkshop:
    'https://plus.unsplash.com/premium_photo-1677698817982-3c1fbb913e8e?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
};

export const HERO_SHOWCASE_IMAGES = {
  mainArch: PAGE_SHOWCASE_IMAGES.homeHeroArch,
  artisanStudio: PAGE_SHOWCASE_IMAGES.homeStudioPhilosophy,
  staggeredStrip: [
    {
      title: 'Hand-Thrown Pottery',
      subtitle: 'Terracotta & Stoneware',
      category: 'pottery',
      image:
        'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
      heightClass: 'h-72 sm:h-80',
    },
    {
      title: 'Heritage Handlooms',
      subtitle: 'Natural Dyed Textiles',
      category: 'textiles',
      image:
        'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80',
      heightClass: 'h-80 sm:h-96',
    },
    {
      title: 'Hammered Brass & Kansa',
      subtitle: 'Metalwork & Dhokra',
      category: 'metalwork',
      image:
        'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=800&q=80',
      heightClass: 'h-72 sm:h-[340px]',
    },
    {
      title: 'Carved Teak & Inlay',
      subtitle: 'Woodwork & Sculptural Decor',
      category: 'woodwork',
      image:
        'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=800&q=80',
      heightClass: 'h-64 sm:h-72',
    },
  ],
};