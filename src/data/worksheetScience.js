// Each difficulty adds application and reasoning within the same school grade.
// Rows: prompt, key term, two distractors, feedback explanation.
const science = {
  1: [
    [
      ['Which body part helps us smell?','nose',['ears','knees'],'The nose detects smells.'],
      ['Which body part helps us taste?','tongue',['elbow','hair'],'Taste buds on the tongue help us taste food.'],
      ['What do we call liquid falling from clouds?','rain',['sand','smoke'],'Rain is liquid water falling from clouds.'],
      ['Which plant part is usually under the soil?','roots',['flower','fruit'],'Roots usually grow in soil and take in water.'],
      ['Which animal usually has feathers?','bird',['fish','cat'],'Feathers are a feature of birds.'],
    ],
    [
      ['A toy car rolls when you move it away with your hand. What action did you use?','push',['taste','melt'],'A push moves an object away from the pushing hand.'],
      ['You bring a toy towards you using a string. What action did you use?','pull',['freeze','smell'],'A pull brings an object towards the pulling force.'],
      ['Which material is normally used to make a clear windowpane?','glass',['wool','paper'],'Clear glass is used for windows because light can pass through it.'],
      ['Which sense tells you that a bell is ringing?','hearing',['taste','smell'],'Hearing lets us detect sounds.'],
      ['What do we call water when it becomes solid in a freezer?','ice',['steam','soil'],'Frozen water is ice.'],
      ['Which part of a tree supports its branches?','trunk',['petal','seed'],'A tree trunk supports branches and leaves.'],
      ['Which animal has fins for swimming?','fish',['goat','ant'],'Fish use fins to help move and balance in water.'],
      ['What do we call the weather when moving air blows leaves?','windy',['snowy','still'],'Windy weather has moving air.'],
    ],
    [
      ['What tool would you use to compare the lengths of two pencils?','ruler',['plate','blanket'],'A ruler lets us compare and measure length.'],
      ['Which sense helps you notice that a cloth is rough?','touch',['hearing','smell'],'Touch helps us feel textures.'],
      ['What should you give a dry potted plant first: water or paint?','water',['paint','salt'],'Plants need water to stay healthy.'],
      ['A wet shirt becomes dry outside. Which source warms it during a sunny day?','Sun',['Moon','sand'],'Energy from the Sun warms the shirt and helps water evaporate.'],
      ['Which material soaks up a small spill: cotton cloth or metal foil?','cotton',['metal','glass'],'Cotton cloth absorbs water.'],
      ['Which animal carries a hard shell as part of its body?','turtle',['dog','bird'],'A turtle has a shell that helps protect its body.'],
      ['What do we call a place where an animal lives?','home',['meal','shadow'],'An animal needs a suitable place to live.'],
      ['What do we call the dark shape made when an object blocks light?','shadow',['echo','rainbow'],'An object blocking light can make a shadow.'],
      ['Which state of matter is water in a drinking cup?','liquid',['solid','gas'],'Liquid water flows and takes the shape of its container.'],
      ['Which material is easiest to bend into a paper fan?','paper',['stone','glass'],'Paper can be folded without needing to break a rigid object.'],
    ],
  ],
  2: [
    [
      ['What do we call a young plant growing from a seed?','seedling',['pebble','adult'],'A seedling is a young plant.'],
      ['Which part of a flowering plant can develop into a fruit?','flower',['root','stem'],'Fruits develop from parts of flowers.'],
      ['How many legs does an insect have? Write the word, not a digit.','six',['four','eight'],'Insects have six legs.'],
      ['Which material is attracted to a common classroom magnet?','iron',['wood','rubber'],'Iron is attracted to a magnet.'],
      ['What state of matter keeps a fixed shape, like a stone?','solid',['liquid','gas'],'A solid has a fixed shape unless a force changes it.'],
    ],
    [
      ['What process changes ice to liquid water?','melting',['freezing','cutting'],'Melting changes a solid into a liquid.'],
      ['What process changes liquid water to ice?','freezing',['melting','bending'],'Freezing changes liquid water into solid ice.'],
      ['What do we call an animal that eats plants?','herbivore',['carnivore','producer'],'A herbivore feeds on plants.'],
      ['Which plant part carries water between the roots and leaves?','stem',['petal','fruit'],'The stem contains tubes that transport water.'],
      ['What is the name for the frog stage with a tail that lives in water?','tadpole',['kitten','chick'],'A tadpole is a young stage in a frog life cycle.'],
      ['What natural material do earthworms live in and help mix?','soil',['glass','plastic'],'Earthworms move through soil and help mix it.'],
      ['Which material is stretchy: a rubber band or a wooden block?','rubber',['wood','stone'],'Rubber can stretch and return towards its earlier shape.'],
      ['Which action means using an object again?','reuse',['litter','waste'],'Reuse means using an item again rather than discarding it.'],
    ],
    [
      ['Two plants receive different amounts of water. Which supply should you keep equal when comparing only water needs?','light',['water','colour'],'Keep their light supply similar so water is the condition being compared.'],
      ['A magnet pulls a nail without touching it. Which object provides the force?','magnet',['paper','water'],'A magnet can exert a force from a distance.'],
      ['Water takes the shape of a new container. Which state describes it?','liquid',['solid','metal'],'A liquid changes shape to fit its container.'],
      ['Which property makes a towel useful for drying wet hands?','absorbency',['hardness','transparency'],'Absorbency is the ability to soak up water.'],
      ['Which property helps a clear window let you see outside?','transparency',['stretchiness','roughness'],'Transparency allows light through so objects can be seen.'],
      ['An animal eats both fruit and insects. What feeding group does it belong to?','omnivore',['herbivore','producer'],'Omnivores eat both plant and animal foods.'],
      ['Which stage comes before an adult butterfly: caterpillar or tadpole?','caterpillar',['tadpole','seed'],'Caterpillars are part of the butterfly life cycle.'],
      ['What force can slow a toy sliding across a rough mat?','friction',['light','sound'],'Friction opposes sliding between surfaces.'],
      ['What do we call the usual place an animal finds food, water and shelter?','habitat',['tool','seed'],'A habitat supplies conditions an organism needs.'],
      ['Which material is waterproof enough for a simple rain cover?','plastic',['tissue','cotton'],'A plastic sheet does not easily let rain soak through.'],
    ],
  ],
  3: [
    [
      ['What is the name of the star at the centre of our solar system?','Sun',['Moon','Earth'],'The Sun is our solar system’s star.'],
      ['Which force pulls a dropped ball towards the ground?','gravity',['sound','light'],'Gravity attracts the ball towards Earth.'],
      ['Which plant part usually makes most of its food?','leaf',['root','seed'],'Leaves use light to make food.'],
      ['What do we call an animal that hunts other animals for food?','predator',['producer','plant'],'A predator hunts prey.'],
      ['What is the name for an object that gives out its own light?','source',['shadow','reflection'],'A light source gives out light.'],
    ],
    [
      ['What process changes liquid water into water vapour?','evaporation',['freezing','melting'],'Evaporation changes liquid water into gas.'],
      ['What do we call light bouncing from a surface?','reflection',['evaporation','friction'],'Reflection happens when light bounces from a surface.'],
      ['Which force opposes a book sliding across a table?','friction',['gravity','magnetism'],'Friction acts between surfaces and opposes sliding.'],
      ['What is the name of a complete electrical path around which current can flow?','circuit',['shadow','habitat'],'An electrical circuit needs a complete conducting path.'],
      ['Which material usually conducts electricity well: copper or rubber?','copper',['rubber','wood'],'Copper is a good electrical conductor.'],
      ['What do we call an animal eaten by a predator?','prey',['producer','sunlight'],'Prey is an animal that a predator feeds on.'],
      ['What do we call an animal without a backbone?','invertebrate',['vertebrate','mammal'],'Invertebrates do not have a backbone.'],
      ['Which change makes a solid water sample become liquid?','melting',['freezing','condensation'],'Ice melts when it gains enough energy.'],
    ],
    [
      ['A puddle becomes smaller on a warm day without spilling. Which process explains it?','evaporation',['melting','freezing'],'Some liquid water becomes water vapour.'],
      ['A torch goes out when its switch opens the path. What must be complete for it to light?','circuit',['shadow','food'],'Current needs a complete circuit.'],
      ['Which force makes bicycle tyres grip a road?','friction',['reflection','evaporation'],'Friction between tyre and road provides grip.'],
      ['A seedling bends towards a window. Which resource is it growing towards?','light',['salt','plastic'],'Plants respond to light, which they use to make food.'],
      ['In grass → grasshopper → bird, which organism is the producer?','grass',['grasshopper','bird'],'Grass makes its own food using sunlight.'],
      ['Which tool is suitable for comparing the temperature of two water samples?','thermometer',['ruler','magnet'],'A thermometer measures temperature.'],
      ['A fish has a backbone. Which group includes it?','vertebrate',['invertebrate','insect'],'Vertebrates have a backbone.'],
      ['What is light doing when you see an image in a mirror?','reflecting',['freezing','growing'],'A mirror reflects light to form an image.'],
      ['Which property makes rubber useful around an electrical wire?','insulation',['transparency','absorbency'],'Rubber resists electrical current and can act as insulation.'],
      ['Which part of a fair comparison should you change deliberately?','variable',['conclusion','answer'],'The chosen variable is the condition deliberately changed.'],
    ],
  ],
  4: [
    [
      ['What do we call an organism that makes its own food, such as a green plant?','producer',['predator','prey'],'A producer makes food using an energy source such as sunlight.'],
      ['What process changes water vapour into liquid water?','condensation',['evaporation','melting'],'Condensation is a gas-to-liquid change.'],
      ['What do we call a material that allows electrical current to flow easily?','conductor',['insulator','shadow'],'A conductor allows current to flow easily.'],
      ['What is the name of Earth’s natural satellite?','Moon',['Sun','Mars'],'The Moon orbits Earth.'],
      ['What force resists motion between touching surfaces?','friction',['reflection','light'],'Friction acts between surfaces in contact.'],
    ],
    [
      ['What process in the water cycle carries water from clouds to the ground?','precipitation',['evaporation','condensation'],'Rain and other water falling from clouds are precipitation.'],
      ['What do we call an organism that breaks down dead material?','decomposer',['predator','producer'],'Decomposers help return nutrients from dead material.'],
      ['Which material is usually an electrical insulator: plastic or copper?','plastic',['copper','aluminium'],'Plastic resists electrical current.'],
      ['What process allows green plants to make food using light?','photosynthesis',['freezing','friction'],'Photosynthesis uses light energy to make food.'],
      ['What do we call a change that can usually be undone, such as melting ice?','reversible',['permanent','magnetic'],'A reversible change can be reversed under suitable conditions.'],
      ['Which form of energy can we detect as sound from a drum?','sound',['chemical','light'],'A vibrating drum produces sound.'],
      ['What is the name for a gas spreading through the available space?','diffusion',['freezing','melting'],'Diffusion spreads particles from areas of higher concentration.'],
      ['Which soil component comes from decayed living material?','humus',['plastic','glass'],'Humus is decayed organic material in soil.'],
    ],
    [
      ['Drops appear outside a cold bottle. Which process formed them from water vapour in the air?','condensation',['melting','evaporation'],'Water vapour cools into liquid on the cold surface.'],
      ['A plant is the first organism in a food chain. What is its role?','producer',['predator','decomposer'],'A green plant supplies food energy made using light.'],
      ['Only the wire material changes in a circuit test. What is the deliberately changed condition called?','variable',['result','conclusion'],'The material is the tested variable.'],
      ['A wet towel dries faster in moving air. Which process removes its water?','evaporation',['freezing','condensation'],'Liquid water becomes vapour; moving air can help carry vapour away.'],
      ['What type of material should cover a wire to reduce the chance of electric shock?','insulator',['conductor','magnet'],'An insulator resists current flowing through its covering.'],
      ['A rougher surface slows a sliding block more. Which force increased?','friction',['gravity','reflection'],'Rough surfaces often provide more friction.'],
      ['What process changes liquid water to solid water without creating a new substance?','freezing',['burning','rusting'],'Freezing changes the state of water.'],
      ['What is the name for an organism’s features that help it survive in its habitat?','adaptations',['measurements','circuits'],'Adaptations help organisms survive and reproduce in their environments.'],
      ['Which group breaks down fallen leaves and helps recycle nutrients?','decomposers',['predators','satellites'],'Decomposers break down dead material.'],
      ['What do we call the recorded observations used to support an explanation?','evidence',['guess','decoration'],'Evidence is information collected through observation or measurement.'],
    ],
  ],
  5: [
    [
      ['What do we call a testable proposed explanation?','hypothesis',['opinion','decoration'],'A hypothesis can be investigated using evidence.'],
      ['Which gas do plants take in during photosynthesis?','carbon dioxide',['helium','nitrogen'],'Plants use carbon dioxide to make food during photosynthesis.'],
      ['What process changes gas into liquid?','condensation',['evaporation','melting'],'Condensation is a gas-to-liquid change.'],
      ['What do we call an organism that eats other organisms for energy?','consumer',['producer','mineral'],'Consumers obtain food from other organisms.'],
      ['What do we call light bouncing from the Moon’s surface?','reflection',['combustion','evaporation'],'The Moon reflects sunlight.'],
    ],
    [
      ['What variable is deliberately changed in an investigation?','independent variable',['dependent variable','conclusion'],'The independent variable is the condition the investigator changes.'],
      ['What variable is measured as the outcome of an investigation?','dependent variable',['independent variable','prediction'],'The dependent variable is the measured response.'],
      ['Which gas is released by green plants during photosynthesis?','oxygen',['helium','carbon dioxide'],'Oxygen is produced during photosynthesis.'],
      ['What do we call the wearing away and movement of soil or rock by water or wind?','erosion',['condensation','germination'],'Erosion removes and transports material.'],
      ['Which process separates insoluble sand from water using a filter?','filtration',['evaporation','melting'],'A filter traps sand while water passes through.'],
      ['What is the name of a planet’s path around the Sun?','orbit',['axis','shadow'],'An orbit is the path around another body.'],
      ['What force keeps Earth moving in its orbit around the Sun?','gravity',['friction','magnetism'],'The Sun’s gravity attracts Earth.'],
      ['What do we call a substance that dissolves in a liquid?','solute',['solvent','filter'],'The dissolved substance is the solute.'],
    ],
    [
      ['In a test of how light affects plant growth, what is the amount of light called?','independent variable',['dependent variable','conclusion'],'The amount of light is the deliberately changed variable.'],
      ['In that plant-growth test, what is measured plant height called?','dependent variable',['independent variable','control group'],'Plant height is the measured response.'],
      ['What process can recover dissolved salt by allowing the water to become vapour?','evaporation',['filtration','freezing'],'Water evaporates and leaves dissolved salt behind.'],
      ['Which process forms liquid drops when warm moist air meets a cool window?','condensation',['melting','combustion'],'Cooling water vapour causes condensation.'],
      ['What is a community of organisms interacting with their physical surroundings called?','ecosystem',['organ','material'],'An ecosystem includes organisms and their non-living surroundings.'],
      ['What is the term for a result supported by observations rather than simply assumed?','evidence-based',['imaginary','random'],'An evidence-based result is supported by collected observations.'],
      ['Which gas is used by plants to build sugars during photosynthesis?','carbon dioxide',['oxygen','helium'],'Carbon dioxide supplies carbon for photosynthesis.'],
      ['What term describes using resources at a rate that can be maintained for the future?','sustainable',['disposable','unlimited'],'Sustainable use considers long-term availability and environmental effects.'],
      ['What do we call the force that opposes a parachute moving through air?','air resistance',['gravity','reflection'],'Air resistance opposes movement through air.'],
      ['What should scientists repeat to check whether results are consistent?','measurements',['conclusions','opinions'],'Repeating measurements helps reveal variation and consistency.'],
    ],
  ],
};

export function scienceQuestions(grade,level,kind){
  const rows=science[grade][level];
  return rows.map(([prompt,answer,distractors,explanation],i)=>{
    const q={id:`q${i+1}`,type:kind==='choice'?'choice':'text',prompt,answer,explanation};
    if(kind==='choice'){const options=[...distractors];options.splice(i%3,0,answer);q.options=options;}
    return q;
  });
}
