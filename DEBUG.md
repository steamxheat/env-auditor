# Кейс 1

Мешает флаг g. С ним регулярка запоминает место прошлого совпадения в lastIndex. После alex_1 проверка kate_2 начинается не с начала строки и не проходит. Потом lastIndex сбрасывается, поэтому mike_3 проходит, а anna_4 снова пропускается. Для такой проверки нужно убрать g.

```js
const loginRegex = /^[a-z0-9_]{3,12}$/;
const users = ['alex_1', 'kate_2', 'mike_3', 'anna_4'];
const validUsers = users.filter(u => loginRegex.test(u));
console.log(validUsers);
```

# Кейс 2

Символ + захватывает как можно больше текста. Поэтому совпадение идёт от первой кавычки до последней. Можно добавить ?, чтобы поиск остановился на ближайшей закрывающей кавычке.

```js
const log = 'Открыт файл "index.html", затем "style.css"';
const files = log.match(/"(.+?)"/g);
console.log(files);
```

Второй способ — запретить кавычки внутри совпадения через [^"].

```js
const files = log.match(/"[^"]+"/g);
```

Оба варианта вернут два элемента: '"index.html"' и '"style.css"'.

# Кейс 3

В проверке индекса нет начала и конца строки. Регулярка находит любые 6 цифр подряд, даже если рядом есть буквы или другие цифры. Нужны ^ и $.

```js
const postalCodeRegex = /^\d{6}$/;
console.log(postalCodeRegex.test('101000'));
console.log(postalCodeRegex.test('abc123456789'));
console.log(postalCodeRegex.test('1234567'));
```

Результат: true, false, false.

В JavaScript \w не включает русские буквы. Для имени нужно явно указать русский алфавит и отдельно добавить Ё и ё.

```js
const nameRegex = /^[А-Яа-яЁё]{2,20}$/;
console.log(nameRegex.test('Александр'));
console.log(nameRegex.test('Алёна'));
```

Обе проверки вернут true.

# Кейс 4

В C++ знаки + воспринимаются как часть регулярки, а не обычный текст. Такой шаблон не получается создать, и new RegExp выдаёт ошибку. Во втором вызове совпадений нет, поэтому match возвращает null, а у null нельзя прочитать length. Нужно экранировать спецсимволы и возвращать 0, если ничего не нашлось. Для пустого запроса тоже верну 0.

```js
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function countMatches(text, query) {
  if (query === '') return 0;
  const regex = new RegExp(escapeRegex(query), 'gi');
  return (text.match(regex) || []).length;
}

console.log(countMatches('Курс по C++', 'C++'));
console.log(countMatches('Курс по JS', 'Python'));
```

Результат: 1 и 0.
