var app = document.querySelector('#app').__vue__
var lis = Array.prototype.slice.call(document.querySelectorAll('.base-info-item'))
return { route: app.$route.fullPath, items: lis.map(function (li) {
  var img = li.querySelector('img')
  return li.innerText.replace(/\s+/g, ' ') + ' => ' + (img ? img.getAttribute('src') + ' @' + img.naturalWidth + 'x' + img.naturalHeight : 'none')
}) }
