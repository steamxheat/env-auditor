# кейс 1

с флагом g регулярка запомнает место прошлого совпадения в lastIndex
поэтому следующий логин проверяется не с начала и каждый второй пропускается
убираем g и все четыре логина проходят

```js
const loginRegex = /^[a-z0-9_]{3,12}$/;
const users = ['alex_1', 'kate_2', 'mike_3', 'anna_4'];
const validUsers = users.filter(u => loginRegex.test(u));
console.log(validUsers);
```

# кейс 2

знак + захватываает всё от первой кавычки до последней вместе с текстом между файлами
добавляем ? после + и поиск заканчивается на ближайшей закрывающей кавычке

```js
const log = 'Открыт файл "index.html", затем "style.css"';
const files = log.match(/"(.+?)"/g);
console.log(files);
```

второй способ через [^"] чтобы внутри совпадения не было кавычек

```js
const files = log.match(/"[^"]+"/g);
```

оба варианта вернут отдельно "index.html" и "style.css"

# кейс 3

в проврке индекса нет ^ и $ поэтому находятся любые 6 цифр даже внутри другой строки
добавляем начало и конец чтобы проверять весь индекс

```js
const postalCodeRegex = /^\d{6}$/;
console.log(postalCodeRegex.test('101000'));
console.log(postalCodeRegex.test('abc123456789'));
console.log(postalCodeRegex.test('1234567'));
```

результат true false false

в javascript \w не включает русские буквы
для имени указываем руский алфавит и добавляем ё в обоих регистрах

```js
const nameRegex = /^[А-Яа-яЁё]{2,20}$/;
console.log(nameRegex.test('Александр'));
console.log(nameRegex.test('Алёна'));
```

обе проверки вернут true

# кейс 4

в c++ плюсы воспринимаются как команды регулярки и шаблон не создаётся
при поиске python совпадений нет и match возвраащает null у которого нельзя взять length
экранируем спецсимволы а вместо null берём пустой массив
для пустого запроса тоже возвращаем 0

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

результат 1 и 0
