/** Lista de conjuros del Druida del SRD 5.2.1, por identificador estable.
 * Esta lista solo concede acceso a conjuros, NO crea otra copia de sus reglas.
 * Los conjuros pendientes se incorporan al catálogo compartido más adelante.
 */
export const DRUID_SRD_SPELL_IDS=Object.freeze([
 // Trucos
 'druidcraft','elementalism','guidance','mending','message','poison_spray','produce_flame','resistance','shillelagh','spare_the_dying','starry_wisp',
 // Nivel 1
 'animal_friendship','charm_person','create_or_destroy_water','cure_wounds','detect_magic','detect_poison_and_disease','entangle','faerie_fire','fog_cloud','goodberry','healing_word','ice_knife','jump','longstrider','protection_from_evil_and_good','purify_food_and_drink','speak_with_animals','thunderwave',
 // Nivel 2
 'aid','animal_messenger','augury','barkskin','continual_flame','darkvision','enhance_ability','enlarge_reduce','find_traps','flame_blade','flaming_sphere','gust_of_wind','heat_metal','hold_person','lesser_restoration','locate_animals_or_plants','locate_object','moonbeam','pass_without_trace','protection_from_poison','spike_growth',
 // Nivel 3
 'call_lightning','conjure_animals','daylight','dispel_magic','meld_into_stone','plant_growth','protection_from_energy','revivify','sleet_storm','speak_with_plants','water_breathing','water_walk','wind_wall',
 // Nivel 4
 'blight','charm_monster','confusion','conjure_minor_elementals','conjure_woodland_beings','control_water','divination','dominate_beast','fire_shield','freedom_of_movement','giant_insect','hallucinatory_terrain','ice_storm','locate_creature','polymorph','stone_shape','stoneskin','wall_of_fire',
 // Nivel 5
 'antilife_shell','awaken','commune_with_nature','cone_of_cold','conjure_elemental','contagion','geas','greater_restoration','insect_plague','mass_cure_wounds','planar_binding','reincarnate','scrying','tree_stride','wall_of_stone',
 // Nivel 6
 'conjure_fey','find_the_path','flesh_to_stone','heal','heroes_feast','move_earth','sunbeam','transport_via_plants','wall_of_thorns','wind_walk',
 // Nivel 7
 'fire_storm','mirage_arcane','plane_shift','regenerate','reverse_gravity','symbol',
 // Nivel 8
 'animal_shapes','antipathy_sympathy','befuddlement','control_weather','earthquake','incendiary_cloud','sunburst','tsunami',
 // Nivel 9
 'foresight','shapechange','storm_of_vengeance','true_resurrection',
] as const);
