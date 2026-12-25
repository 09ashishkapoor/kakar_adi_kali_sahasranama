/**
 * Themes for browsing: a reading aid made for this site, not a division found in
 * the text. Positions are sorted by hand from the published meanings. A name can
 * sit in several themes or in none.
 */
const span = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

export const THEMES = [
	{
		slug: 'dark-goddess',
		title: 'Kali, the Dark Goddess',
		about: 'Names that call Her Kālī or Kālikā, and names of Her darkness: collyrium, night-dark rivers, the colour beyond all colours.',
		positions: [2, 59, 91, ...span(167, 175), 339, 551, 570, 571, 582, 584, 588, 601, 688, 991, 992],
	},
	{
		slug: 'fierce-forms',
		title: 'Fierce and wrathful forms',
		about: 'Names of terror and sacred wrath, turned against fear, falsehood and harm.',
		positions: [3, 4, 215, 217, 218, 219, 224, 343, 358, 363, 503, 504, 505, 506, 541, 546, 547, 549, 598, 797, 905, 929, 953, 956, 957, 969, 970, 971, 973, 987],
	},
	{
		slug: 'compassion-and-blessing',
		title: 'Compassion and blessing',
		about: 'Names of mercy, tenderness and the giving hand.',
		positions: [5, 25, 51, 57, 60, 63, 65, 66, 69, 81, 90, 356, 357, 372, 375, 406, 429, 526, 527, 637, 638, 712, 842, 896, 899, 908, 941, 951, 981],
	},
	{
		slug: 'mother',
		title: 'The Mother',
		about: 'Names that call Her Mother: of time, of action, of desire, of the smallest creatures.',
		positions: [93, 303, 344, 447, 528, 595, 607, 639, 755, 777, 813, 815, 899, 900, 919, 920, 971],
	},
	{
		slug: 'maiden',
		title: 'The Maiden',
		about: 'Kanyā, Kumārī and Kiśorī: the ever-young Goddess, and the honouring of maidens in worship.',
		positions: [122, 410, 411, 412, 413, 414, 415, 416, 449, 451, 452, 771, ...span(803, 811), 916, 983],
	},
	{
		slug: 'letter-ka',
		title: 'The letter ka',
		about: 'Names built on the syllable that opens every name in this text.',
		positions: [24, 27, 29, 31, 32, 33, 35, 36, 37, 38, 39, 55, 480, 502, 586, 606, 607, 608, 609, 655, 690, 691],
	},
	{
		slug: 'kaha',
		title: 'The sacred sound kaha',
		about: 'A long run of names on one hidden sound, its mantra, its practice and its power.',
		positions: [...span(284, 292), ...span(294, 319), 472, 473],
	},
	{
		slug: 'seed-sounds',
		title: 'Seed sounds and mantras',
		about: 'Krīṃ, krūṃ, hrīṃ and the other seed syllables, alone and in sequence.',
		positions: [1, 3, 166, ...span(474, 479), 614, 615, 682, ...span(866, 870), 874, 875, 876, 879, 880, 881, 912, 913, 914, 926, 927, 928, 929, 947, 961, 962, 963, 997, 998, 999, 1000],
	},
	{
		slug: 'time',
		title: 'Time and the Wheel of Time',
		about: 'Names of Kāla: time that ripens, turns and devours, and the Goddess who consumes even time.',
		positions: [215, 552, 571, 589, 590, ...span(593, 600), 603, 604, 629, ...span(633, 636), 707, 708, 736, 742, 748, 749, 750, 988],
	},
	{
		slug: 'cremation-ground',
		title: 'Skulls and the cremation ground',
		about: 'Names that look straight at death, with skulls, skeletons, headless forms and the dogs of the burning ground.',
		positions: [34, ...span(127, 152), 170, ...span(176, 189), 267, ...span(483, 489), 871, 872, 873],
	},
	{
		slug: 'freedom-from-bondage',
		title: 'The sword and freedom from bondage',
		about: 'Names of the sword, the axe and the saw, and of every impurity, chain and torment She cuts away.',
		positions: [58, 67, 118, 119, 120, 121, 123, 124, 126, 328, 337, 341, 389, 395, 418, 448, 490, 491, 492, 546, 547, 605, 695, 733, 734, 757, 894],
	},
	{
		slug: 'steadiness',
		title: 'Steadiness and strength',
		about: 'Names of the hidden mountain-seat, the tortoise and the unshakable, for endurance and firm ground.',
		positions: [...span(73, 86), 209, 210, 211, 222, ...span(349, 354), 358, 363, 366, 457, 458, 714, 828, 861, 883, 884, 946],
	},
	{
		slug: 'inquiry-and-realization',
		title: 'Inquiry and clear seeing',
		about: 'Names of the question “How?”, of truth as plain as a fruit in the palm, and of wisdom that clears false reasoning.',
		positions: [47, 48, 49, 50, ...span(87, 96), 322, 332, 482, 548, 550, 820, 858, 862, 894],
	},
	{
		slug: 'lotus',
		title: 'The lotus',
		about: 'Lotus-eyed, lotus-born, seated on the lotus and dwelling in the lotus lake of the heart.',
		positions: [6, 23, ...span(40, 46), 51, 52, 53, 54, ...span(97, 112), 152, 373, 375, 420, 585, 587, 760, 846, 847, 940, 941],
	},
	{
		slug: 'flowers-and-forests',
		title: 'Flowers, trees and forests',
		about: 'Kadamba, banana, oleander, jasmine and the wild groves where She loves to dwell.',
		positions: [...span(113, 117), ...span(190, 208), ...span(512, 516), 543, 544, 545, 592, 627, 665, 666, 667, 674, 709, 710, 732, 751, 752, 753, 765, 842, 843, 889, 922, 930, 931, 942],
	},
	{
		slug: 'musk-and-fragrance',
		title: 'Musk, camphor and fragrance',
		about: 'Names scented with musk, camphor and black agarwood, offered in worship.',
		positions: [...span(229, 283), ...span(531, 537), ...span(701, 704)],
	},
	{
		slug: 'sacred-arts',
		title: 'Kalā: rays, arts and subtle powers',
		about: 'Kalā means a ray, a phase of the moon, an art and a subtle power. These names hold all of them.',
		positions: [...span(7, 22), 28, 30, 216, 369, 374, 401, 402, 403, 404, 430, 494, 500, 507],
	},
	{
		slug: 'poetry-and-song',
		title: 'Poetry, song and sacred hearing',
		about: 'Names of poets, stories, music and speech, and of the ear that receives them.',
		positions: [26, ...span(153, 166), 212, 213, 214, 220, 221, 223, 224, 225, 226, 227, 228, 270, 293, 385, 387, 391, 393, 397, 400, 405, 407, 434, 435, 436, 441, 455, 461, 525, 698, 731, 737, 741, 898, 902, 904, 909, 910, 923, 959],
	},
	{
		slug: 'karma',
		title: 'Karma and sacred action',
		about: 'Names of action, its fruit and its undoing, and of the Goddess as the doer behind every deed.',
		positions: [67, 125, ...span(320, 348), 355, 379, 394, 396, 445, 446, 447, 647, 649, 692, 693, 694, 911, 924, 925, 993, 994, 996],
	},
	{
		slug: 'hands-and-rosary',
		title: 'Hands and the rosary',
		about: 'Names of the hand that gives, protects and worships, and of the beads it turns.',
		positions: [...span(57, 66), 68, 69, 70, 71, 72, 359, 406, ...span(421, 429)],
	},
	{
		slug: 'rites-and-offerings',
		title: 'Rites and offerings',
		about: 'Names of fire-offerings, vessels, libations and the things placed before Her.',
		positions: [10, 61, 64, 101, 106, 150, 184, 185, 186, 187, 195, 203, 204, 245, 246, 247, 249, 346, 347, 348, 517, 518, 519, 520, 521, 534, 537, 553, 670, 671, 689, 704, 726, 759, 810, 853],
	},
	{
		slug: 'desire-and-love',
		title: 'Desire and love',
		about: 'Names of Kāma: longing as a creative power, and longing offered back as devotion.',
		positions: [419, 591, ...span(554, 569), ...span(572, 583), ...span(616, 626), 628, 630, 631, 632, ...span(638, 643), 656, 662, 672, 673, ...span(675, 684), 694, 715, 716, 719, 720, 721, 722, 723, 729, 730, 733, 734, 735, 738, 740, 743, 745],
	},
	{
		slug: 'kula',
		title: 'Kula, the sacred lineage',
		about: 'Names of the Kula and Kaula path: its lineage, its teaching and its community.',
		positions: [769, 770, 772, 773, 774, 775, 776, ...span(779, 785), 798, 799, 800, ...span(814, 819), 822, 823, 824, 826, 827, 831, ...span(834, 837), 844, 845, ...span(849, 852), 854, 855, 859, 860, 877, 878, 882, ...span(885, 888), 897, ...span(976, 979), 982],
	},
	{
		slug: 'kundalini',
		title: 'Kuṇḍalinī and the sacred vessel',
		about: 'Names of the coiled power within the body and the vessel in which it is worshipped.',
		positions: [696, 784, 785, 786, 787, 788, 789, 790, 792, 793, 794, 795, 796, 799, 800, 801, 802, 829, 830, 838, 856, 857],
	},
	{
		slug: 'shiva-and-bhairava',
		title: 'Shiva and Bhairava',
		about: 'Names that join Her to Shiva, to Bhairava and to the Lord of Time.',
		positions: [215, 361, 486, 504, 505, 508, 509, 510, 511, 539, 540, 613, 633, 634, 635, 636, 886, 967, 968],
	},
	{
		slug: 'sages-gods-and-heroes',
		title: 'Sages, gods and heroes',
		about: 'Kahola, Kaśyapa, Skanda, Viṣṇu, Kubera, Arjuna, the queens of the epics and others who are linked with Her.',
		positions: [...span(437, 444), 470, 496, 497, 498, 542, 644, 645, 646, 653, 654, 663, 664, 685, 686, 687, 756, 768, 812, 813, 821, 895, 935, 938, 939, 944, 945, 948, 975, 984, 985],
	},
	{
		slug: 'places-and-rivers',
		title: 'Sacred places and rivers',
		about: 'Kāśī, Kāñcī, Kāmarūpa, Kashmir, Kerala, Kedāra, and the waters of the Yamuna and the Kaveri.',
		positions: [501, 602, 610, 611, 612, 613, 620, 621, 657, 658, 659, 660, 661, 688, 689, 699, 705, 706, 713, 724, 952, 964, 965, 966, 967, 968],
	},
	{
		slug: 'animals-and-birds',
		title: 'Animals, birds and small creatures',
		about: 'Tortoise, elephant, musk deer, cuckoo, dog and insect: no creature is outside Her.',
		positions: [34, 209, 210, 211, 229, 230, 231, 232, ...span(349, 354), 364, 365, 367, 368, ...span(456, 460), 523, 525, 637, 758, 761, 762, 764, 766, 767, 778, 832, 833, 871, 872, 873, 883, 884, ...span(918, 921), 923, 958, 959, 974],
	},
	{
		slug: 'source-and-maker',
		title: 'The source and maker',
		about: 'Names of the root, the cause and the artisan: the one from whom all things take shape.',
		positions: [370, 371, 386, 394, 396, 402, 404, 529, 530, 648, 650, 697, 711, 744, 777],
	},
	{
		slug: 'light-and-gold',
		title: 'Light and gold',
		about: 'Names of radiance: gold, moonlight, countless suns and fires.',
		positions: [17, 376, 450, 453, 468, 515, 519, 524, 640, 651, 652, 668, 669, 725, 726, 727, 728, 888, 943, 981, 988, 989, 990],
	},
	{
		slug: 'form-and-ornaments',
		title: 'Her form, hair and ornaments',
		about: 'Names that describe how She appears: eyes, limbs, loosened hair, crown, girdle and anklets.',
		positions: [51, 97, 352, 360, 361, 365, 375, 380, 381, 382, 383, 384, 462, 463, 464, 538, 580, 730, 746, 747, 760, 839, 840, 841, 863, 864, 901, 915, 917, 933, 934, 936, 937, 995],
	},
	{
		slug: 'kali-age',
		title: 'The Kali age',
		about: 'Names of the present age, Kali with short vowels, which is a different word from the name Kālī.',
		positions: [388, 389, 390, 431, 432, 433, 493, 499, 526],
	},
];
