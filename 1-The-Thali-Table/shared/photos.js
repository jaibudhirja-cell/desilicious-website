/* DesiLicious — photo map (preview only). Photos are hotlinked from Wikimedia Commons.
   Each entry: [File name on Commons, author, licence]. Replace with the client's own photography before launch. */
(function(){
window.DL = window.DL || {};
var P = {
 'hero':['feast1.jpg','Client-supplied photo','',1],
 'thali':['thali-hand.jpg','Client-supplied photo','',1],
 'tiffin':['tiffin-brand.jpg','Client-supplied photo','',1],
 'tiffin2':['tiffin-counter.jpg','Client-supplied photo','',1],
 'dabba3':['tiffin-granite.jpg','Client-supplied photo','',1],
 'catering':['family-feast.jpg','Client-supplied photo','',1],
 'catering2':['feast2.jpg','Client-supplied photo','',1],
 'homemeal':['family2.jpg','Client-supplied photo','',1],
 'a-butterchicken':['bc-plate.jpg','Client-supplied photo','',1],
 'f-butter':['bc-table.jpg','Client-supplied photo','',1],
 'a-chickbiryani':['biryani-tray.jpg','Client-supplied photo','',1],
 'a-paneerbm':['paneer-plate.jpg','Client-supplied photo','',1],
 'f-paneer':['paneer-plate2.jpg','Client-supplied photo','',1],
 'tiffin-prep':['tiffin-prep.jpg','Client-supplied photo','',1],
 'tiffin-tower':['tiffin-tower.jpg','Client-supplied photo','',1],
 'delivery':['delivery.jpg','Client-supplied photo','',1],
 'bag':['bag.jpg','Client-supplied photo','',1],
 'freezer':['freezer.jpg','Client-supplied photo','',1],
 'frozen-pack':['frozen-pack.jpg','Client-supplied photo','',1],
 'buffet':['buffet.jpg','Client-supplied photo','',1],
 'family3':['family3.jpg','Client-supplied photo','',1],
 'feast1b':['feast1.jpg','Client-supplied photo','',1],
 'paneer2':['paneer-plate2.jpg','Client-supplied photo','',1],
 // à la carte
 'a-samosa':['Samosachutney.jpg','kspoddar','CC BY-SA 2.0'],
 'a-paneertikka':['Paneer Tikka (2172840954).jpg','Flickr contributor','CC BY 2.0'],
 'a-dalmakhani':['Punjabi Dal Makhani.JPG','Sanya1492','CC BY-SA 4.0'],
 'a-ctm':['Homemade chicken tikka masala.jpg','Rezwalker','CC BY-SA'],
 'a-chana':['Chana masala.jpg','Simon Law','CC BY-SA 2.0'],
 'a-palak':['Palak Paneer (Cottage cheese in spinach gravy).jpg','DreamyFlutura11','CC BY-SA'],
 'a-baingan':['Baigan ka Bharta.jpg','Commons contributor','CC BY-SA'],
 'a-rogan':['Mutton Rogan Josh curry.jpg','Kajori.p','CC BY-SA 4.0'],
 'a-fish':['Goan Fish Curry.jpg','Ramakrishna Reddy y','CC BY 2.0'],
 'a-eggcurry':['Egg curry.jpg','Andrea Nguyen','CC BY 2.0'],
 'a-vegbiryani':['Veg Kaju Biryani.jpg','Karan Aggarwal','CC BY-SA'],
 'a-naan':['Garlic Naan.JPG','Durvankur Patil','CC BY-SA 4.0'],
 'a-roti':['2 Chapati warm and ready to be eaten.jpg','KittyKaht','CC BY'],
 'a-gulab':['Gulab jamun 1.jpg','Maharana7573','CC BY-SA 4.0'],
 'a-kheer':['Kheer.jpg','stu spivack','CC BY-SA 2.0'],
 'a-mango':['Mango Lassi made out of Mango pulp and Milk.JPG','Gupchup','CC BY-SA 4.0'],
 // frozen
 'f-dal':['Dal makhani.jpg','Commons contributor','CC BY-SA'],
 'f-rajma':['Rajma Chawal Rajma Rice.jpg','Sayanilive','CC BY-SA'],
 'f-chana':['Choleindia.jpg','Commons contributor','CC BY-SA'],
 'f-lamb':['Mutton rogan Josh (kashmiri cuisine).jpg','Commons contributor','CC BY-SA'],
 'f-vegbir':['Hyderabadi Vegetable Biryani.jpg','Nish1892','CC BY-SA 4.0'],
 'f-chickbir':['Chicken Biryani in Chennai.jpg','Rupamdas75','CC BY-SA'],
 'f-samosa':['Samosa with tamarind chutney and tomato sauce.jpg','Commons contributor','CC BY-SA'],
 'f-chapati':['Roti 3.jpg','Commons contributor','CC BY-SA'],
 // scenes
 'ctm-naan':['Chicken Tikka Masala.jpeg','David Johnson','CC BY-SA'],
 'fishthali':['Goan Kingfish Thali.jpg','FoodieGoa','CC BY-SA'],
 'palak-roti':['Rotis Around Palak Paneer.jpg','Akash128','CC BY-SA']
};
DL.PHOTOS = P;
DL.photoUrl = function(key,w){
  var e = P[key]; if(!e) return '';
  if(e[3]) return 'shared/img/'+e[0];
  return 'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(e[0].replace(/ /g,'_'))+'?width='+(w||800);
};
DL.photoPage = function(key){ var e=P[key]; if(e&&e[3]) return '#'; return e?'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(e[0].replace(/ /g,'_')):''; };
DL.hasPhoto = function(key){ return !!P[key]; };
/* <img> with graceful fallback: on error the img hides and parent gets .nophoto */
DL.photoImg = function(key,alt,w,cls){
  if(!P[key]) return '';
  return '<img class="'+(cls||'ph')+'" src="'+DL.photoUrl(key,w)+'" alt="'+(alt||'').replace(/"/g,'&quot;')+'" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display=\'none\';this.parentNode&&this.parentNode.classList.add(\'nophoto\')">';
};
DL.creditsHTML = function(){
  return Object.keys(P).map(function(k){var e=P[k];if(e[3])return '<li>'+e[0]+' — client-supplied photograph</li>';return '<li><a href="'+DL.photoPage(k)+'" target="_blank" rel="noopener">'+e[0]+'</a> — '+e[1]+', '+e[2]+'</li>';}).join('');
};
})();
