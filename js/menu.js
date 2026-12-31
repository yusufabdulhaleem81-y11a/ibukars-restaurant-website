/* Source: supplied WhatsApp catalogue screenshots and the user's menu brief.
 * Prices are in Nigerian naira. null = price not shown in the supplied catalogue.
 * Set a null price to a verified number when the restaurant confirms it.
 * Illustration flags identify photos not represented in the original catalogue.
 * Other menu images are AI-enhanced references; original screenshot crops remain in assets/images/.
 */
const MENU_CATEGORIES = [
  'Rice Dishes','Local Northern Dishes','Spaghetti and Pasta','Swallow and Soups',
  'Proteins and Extras','Grilled Foods','Snacks and Small Chops','Cakes and Desserts',
  'Drinks and Beverages','Catering and Event Packages'
];
const MENU_PRODUCTS = [
['jollof-rice','Jollof Rice',0,null,'Tomato-seasoned rice; enquire about the daily serving.',true],
['fried-rice','Fried Rice',0,null,'Savoury rice with vegetables.',true],
['white-rice','White Rice',0,null,'Steamed rice; ask about available accompaniments.',true],
['basmati-rice','Basmati Rice',0,null,'Fragrant long-grain rice.',true],
['chinese-fried-rice','Chinese Fried Rice',0,4500,'Chinese-style fried rice.'],
['mandi-rice','Mandi Rice',0,4500,'Aromatic rice with a savoury accompaniment.'],
['chicken-biryani','Chicken Biryani',0,4000,'Fragrant spiced rice with chicken.'],
['spaghetti','Spaghetti',2,null,'A comforting pasta dish; enquire about available portions.',true],
['noodles','Noodles',2,5000,'Savoury noodles with vegetables.'],
['yam-porridge','Yam Porridge',1,3000,'Soft yam in a rich, seasoned sauce.'],
['shinkafa-da-wake','Shinkafa da Wake',1,3500,'Traditional Northern rice and beans.'],
['dambun-shinkafa','Dambun Shinkafa',1,4000,'Traditional steamed rice couscous.'],
['danwake','Danwake',1,4000,'Traditional Northern bean-flour dumplings.'],
['tuwo','Tuwo',3,null,'Traditional swallow; enquire about soup choices.',true],
['tuwon-biski','Tuwon Biski Miyar Zogale',3,3000,'Traditional biski with moringa soup. Prepared on order.'],
['catfish-peppersoup','Catfish Peppersoup',3,3500,'Catfish in a warming spiced broth.'],
['chicken-peppersoup','Chicken Peppersoup',3,3500,'Chicken in a fragrant pepper broth.'],
['pounded-yam','Pounded Yam with Vegetable Soup',3,4000,'Smooth pounded yam with vegetable soup.'],
['cow-leg-tail','Cow Leg and Tail Peppersoup with Massa',3,4000,'Cow leg and tail peppersoup with massa.'],
['shawarma','Beef Shawarma',6,2500,'A savoury beef-filled wrap.'],
['grill-chicken','Grilled Chicken with Chips — Half',5,5000,'Half grilled chicken with chips; prepared on order.'],
['grill-chicken-full','Grilled Chicken with Chips — Full',5,10000,'Full grilled chicken with chips; prepared on order.',false,'grill-chicken'],
['grill-fish','Grilled Fish with Chips',5,5000,'Grilled fish served with chips.'],
['yamballs','Yamballs with Pepper Chicken',6,4000,'Golden yam balls paired with peppered chicken.'],
['yamballs-fish','Yamballs with Pepper Fish',6,3500,'Yam balls with peppered fish.'],
['chips-egg-plantain','Chips, Egg and Plantain',4,3500,'A satisfying combination of familiar favourites.'],
['coleslaw','Coleslaw',4,null,'A colourful salad side; enquire about the price.'],
['fried-meatpies','Fried Meatpies',6,800,'Golden pastries with savoury filling.'],
['plain-doughnut','Plain Doughnut',6,400,'A classic doughnut.'],
['plain-ring-doughnut','Plain Ring Doughnut',6,400,'Golden ring-shaped doughnut.'],
['milky-doughnuts','Milky Doughnuts',6,3000,'Soft doughnuts with a milky filling.'],
['bento-cakes','Bento Cakes — Blue',7,4000,'Personal-sized cake with blue decorations.'],
['bento-cake-themed','Bento Cake — Themed',7,4000,'A themed cake; enquire about available designs.'],
['bento-cake-black','Bento Cakes — Black & White',7,4000,'Monochrome decorated bento cake.'],
['bento-cake-silver','Bento Cakes — Silver',7,4000,'Silver and white decorated bento cake.'],
['bento-cake-pink','Bento Cakes — Pink',7,4000,'Pink and white decorated bento cake.'],
['bento-box-blue','Bento Box — Blue',7,6000,'A blue decorated bento box.'],
['bento-box-green','Bento Box — Green',7,6000,'A green decorated bento box.'],
['birthday-cakes','Birthday Cake — Red Floral',7,25000,'Catalogue price; final price depends on size.'],
['birthday-cake-butterfly','Birthday Cake — Butterfly',7,29000,'Decorated celebration cake. Confirm size and design.'],
['birthday-cake-floral','Birthday Cake — Floral',7,18000,'A floral celebration cake.'],
['birthday-cake-square','Birthday Cake — Square',7,20000,'Square decorated birthday cake.'],
['birthday-cake-drip','Birthday Cake — Drip Design',7,18000,'Decorated drip cake; confirm dimensions.'],
['budget-cakes','Budget Cake — Blue',7,15000,'A blue decorated budget cake.'],
['budget-cakes-10k','Budget Cake — Classic',7,10000,'A simple decorated budget cake.'],
['slice-cake','Slice Cake',7,2500,'Chocolate, vanilla or combination slice.'],
['tres-leches-milkcake','Tres Leches Milk Cake',7,2500,'Creamy milk-soaked cake; catalogue option.'],
['tres-leches-milkcake-large','Tres Leches Milk Cake — Other Option',7,3000,'Second catalogue option; confirm serving size.'],
['tres-leches','Tres Leches Milkshake',8,null,'Milkshake as requested; price and availability to confirm.',true],
['sweetened-yoghurt','Sweetened Yoghurt',8,2000,'Bottled sweetened yoghurt.'],
['traditional-drinks','Traditional Homemade Drinks',8,500,'Ask about available homemade drink flavours.'],
['small-chops-packages','Small Chops Package for Events',9,2000,'Packaged assorted bites for events.'],
['jollof-events','Jollof Rice for Events',9,3500,'Packaged jollof rice for event orders.'],
['mixed-event-meal','Mixed Event Meal',9,3500,'Mixed meal platter shown in the event catalogue.'],
['catering-event-meals','Catering and Event Meals',9,null,'Meals tailored to your event; request a quotation.',true],
['wedding-cakes','Wedding and Event Cakes',9,null,'Custom cakes for weddings and celebrations.',true],
['food-trays','Food Trays and Bulk Orders',9,null,'Meal trays for gatherings and group orders.',true]
].map(([id,name,category,price,description,illustration=false,img=id]) => ({
  id,name,category:MENU_CATEGORIES[category],description,price,illustration,
  enhanced:!illustration, image:'assets/images/'+img+(illustration?'':'-enhanced')+'.webp'
}));
