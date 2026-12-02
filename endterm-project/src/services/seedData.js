// СТАРТОВЫЕ ДАННЫЕ. Один раз кладутся в localStorage, дальше fake API работает уже с localStorage.

// 120 книг в коротком виде: "Название|Автор|Год|Жанр|Страниц|Язык"
const RAW_BOOKS = `The Hobbit|J. R. R. Tolkien|1937|Fantasy|310|English
The Fellowship of the Ring|J. R. R. Tolkien|1954|Fantasy|423|English
The Two Towers|J. R. R. Tolkien|1954|Fantasy|352|English
The Return of the King|J. R. R. Tolkien|1955|Fantasy|416|English
Harry Potter and the Philosopher's Stone|J. K. Rowling|1997|Fantasy|223|English
Harry Potter and the Chamber of Secrets|J. K. Rowling|1998|Fantasy|251|English
Harry Potter and the Prisoner of Azkaban|J. K. Rowling|1999|Fantasy|317|English
A Game of Thrones|George R. R. Martin|1996|Fantasy|694|English
The Name of the Wind|Patrick Rothfuss|2007|Fantasy|662|English
The Last Wish|Andrzej Sapkowski|1993|Fantasy|288|Polish
Mistborn: The Final Empire|Brandon Sanderson|2006|Fantasy|541|English
The Way of Kings|Brandon Sanderson|2010|Fantasy|1007|English
American Gods|Neil Gaiman|2001|Fantasy|465|English
Good Omens|Terry Pratchett, Neil Gaiman|1990|Fantasy|412|English
The Colour of Magic|Terry Pratchett|1983|Fantasy|285|English
Dune|Frank Herbert|1965|Sci-Fi|612|English
Foundation|Isaac Asimov|1951|Sci-Fi|255|English
I, Robot|Isaac Asimov|1950|Sci-Fi|253|English
Neuromancer|William Gibson|1984|Sci-Fi|271|English
The Martian|Andy Weir|2011|Sci-Fi|369|English
Project Hail Mary|Andy Weir|2021|Sci-Fi|476|English
Ender's Game|Orson Scott Card|1985|Sci-Fi|324|English
The Left Hand of Darkness|Ursula K. Le Guin|1969|Sci-Fi|304|English
Hyperion|Dan Simmons|1989|Sci-Fi|482|English
The Three-Body Problem|Liu Cixin|2008|Sci-Fi|400|Chinese
Solaris|Stanisław Lem|1961|Sci-Fi|204|Polish
Roadside Picnic|Arkady and Boris Strugatsky|1972|Sci-Fi|209|Russian
The Hitchhiker's Guide to the Galaxy|Douglas Adams|1979|Sci-Fi|193|English
Fahrenheit 451|Ray Bradbury|1953|Dystopia|158|English
1984|George Orwell|1949|Dystopia|328|English
Animal Farm|George Orwell|1945|Dystopia|112|English
Brave New World|Aldous Huxley|1932|Dystopia|311|English
We|Yevgeny Zamyatin|1924|Dystopia|226|Russian
The Handmaid's Tale|Margaret Atwood|1985|Dystopia|311|English
The Hunger Games|Suzanne Collins|2008|Dystopia|374|English
Never Let Me Go|Kazuo Ishiguro|2005|Dystopia|288|English
The Road|Cormac McCarthy|2006|Dystopia|287|English
Blindness|José Saramago|1995|Dystopia|326|Portuguese
Crime and Punishment|Fyodor Dostoevsky|1866|Classic|671|Russian
The Brothers Karamazov|Fyodor Dostoevsky|1880|Classic|796|Russian
The Idiot|Fyodor Dostoevsky|1869|Classic|656|Russian
War and Peace|Leo Tolstoy|1869|Classic|1225|Russian
Anna Karenina|Leo Tolstoy|1878|Classic|864|Russian
The Master and Margarita|Mikhail Bulgakov|1967|Classic|384|Russian
Eugene Onegin|Alexander Pushkin|1833|Classic|240|Russian
Dead Souls|Nikolai Gogol|1842|Classic|352|Russian
Fathers and Sons|Ivan Turgenev|1862|Classic|226|Russian
Pride and Prejudice|Jane Austen|1813|Classic|279|English
Jane Eyre|Charlotte Brontë|1847|Classic|500|English
Wuthering Heights|Emily Brontë|1847|Classic|416|English
Great Expectations|Charles Dickens|1861|Classic|505|English
Moby-Dick|Herman Melville|1851|Classic|635|English
The Great Gatsby|F. Scott Fitzgerald|1925|Classic|180|English
To Kill a Mockingbird|Harper Lee|1960|Classic|281|English
The Catcher in the Rye|J. D. Salinger|1951|Classic|277|English
Les Misérables|Victor Hugo|1862|Classic|1463|French
Madame Bovary|Gustave Flaubert|1856|Classic|329|French
Don Quixote|Miguel de Cervantes|1605|Classic|863|Spanish
One Hundred Years of Solitude|Gabriel García Márquez|1967|Classic|417|Spanish
The Metamorphosis|Franz Kafka|1915|Classic|201|German
The Trial|Franz Kafka|1925|Classic|255|German
Steppenwolf|Hermann Hesse|1927|Classic|237|German
No Longer Human|Osamu Dazai|1948|Classic|176|Japanese
Abai's Path|Mukhtar Auezov|1942|Classic|656|Kazakh
The Day Lasts More Than a Hundred Years|Chingiz Aitmatov|1980|Classic|352|Russian
The Kite Runner|Khaled Hosseini|2003|Classic|371|English
The Count of Monte Cristo|Alexandre Dumas|1844|Adventure|1276|French
The Three Musketeers|Alexandre Dumas|1844|Adventure|625|French
Treasure Island|Robert Louis Stevenson|1883|Adventure|292|English
Robinson Crusoe|Daniel Defoe|1719|Adventure|320|English
Around the World in Eighty Days|Jules Verne|1872|Adventure|240|French
Twenty Thousand Leagues Under the Seas|Jules Verne|1870|Adventure|426|French
The Call of the Wild|Jack London|1903|Adventure|172|English
Life of Pi|Yann Martel|2001|Adventure|319|English
Norwegian Wood|Haruki Murakami|1987|Romance|296|Japanese
Love in the Time of Cholera|Gabriel García Márquez|1985|Romance|348|Spanish
Jamilia|Chingiz Aitmatov|1958|Romance|96|Kyrgyz
Me Before You|Jojo Moyes|2012|Romance|369|English
The Notebook|Nicholas Sparks|1996|Romance|214|English
Kafka on the Shore|Haruki Murakami|2002|Fantasy|505|Japanese
The Hound of the Baskervilles|Arthur Conan Doyle|1902|Mystery|256|English
A Study in Scarlet|Arthur Conan Doyle|1887|Mystery|108|English
Murder on the Orient Express|Agatha Christie|1934|Mystery|256|English
And Then There Were None|Agatha Christie|1939|Mystery|272|English
The Girl with the Dragon Tattoo|Stieg Larsson|2005|Mystery|465|Swedish
Gone Girl|Gillian Flynn|2012|Mystery|422|English
The Da Vinci Code|Dan Brown|2003|Mystery|489|English
The Name of the Rose|Umberto Eco|1980|Mystery|512|Italian
The Shadow of the Wind|Carlos Ruiz Zafón|2001|Mystery|487|Spanish
Perfume|Patrick Süskind|1985|Mystery|263|German
Dracula|Bram Stoker|1897|Horror|418|English
Frankenstein|Mary Shelley|1818|Horror|280|English
It|Stephen King|1986|Horror|1138|English
The Shining|Stephen King|1977|Horror|447|English
The Haunting of Hill House|Shirley Jackson|1959|Horror|246|English
Alice's Adventures in Wonderland|Lewis Carroll|1865|Children|200|English
Charlotte's Web|E. B. White|1952|Children|184|English
The Lion, the Witch and the Wardrobe|C. S. Lewis|1950|Children|208|English
Matilda|Roald Dahl|1988|Children|240|English
The Little Prince|Antoine de Saint-Exupéry|1943|Children|96|French
Sapiens|Yuval Noah Harari|2011|History|443|English
Guns, Germs, and Steel|Jared Diamond|1997|History|480|English
The Nomads|Ilyas Esenberlin|1976|History|848|Kazakh
The Silk Roads|Peter Frankopan|2015|History|636|English
The Diary of a Young Girl|Anne Frank|1947|Biography|283|Dutch
Steve Jobs|Walter Isaacson|2011|Biography|656|English
Long Walk to Freedom|Nelson Mandela|1994|Biography|656|English
Einstein: His Life and Universe|Walter Isaacson|2007|Biography|704|English
A Brief History of Time|Stephen Hawking|1988|Science|256|English
Cosmos|Carl Sagan|1980|Science|396|English
The Selfish Gene|Richard Dawkins|1976|Science|360|English
The Gene|Siddhartha Mukherjee|2016|Science|592|English
Meditations|Marcus Aurelius|180|Philosophy|254|Greek
Thus Spoke Zarathustra|Friedrich Nietzsche|1883|Philosophy|352|German
The Prince|Niccolò Machiavelli|1532|Philosophy|140|Italian
Siddhartha|Hermann Hesse|1922|Philosophy|152|German
The Alchemist|Paulo Coelho|1988|Philosophy|197|Portuguese
Clean Code|Robert C. Martin|2008|Programming|464|English
The Pragmatic Programmer|Andrew Hunt, David Thomas|1999|Programming|352|English
Eloquent JavaScript|Marijn Haverbeke|2011|Programming|472|English
Refactoring|Martin Fowler|1999|Programming|448|English
Design Patterns|Erich Gamma et al.|1994|Programming|395|English
Atomic Habits|James Clear|2018|Psychology|320|English
Thinking, Fast and Slow|Daniel Kahneman|2011|Psychology|499|English
Man's Search for Meaning|Viktor Frankl|1946|Psychology|165|German`

// Превращаем строки в объекты книг. Остальные поля (рейтинг, экземпляры, полка, ISBN)
// вычисляем по номеру книги - чтобы данные были разные, но одинаковые при каждом запуске.
function buildBooks() {
  return RAW_BOOKS.split('\n').map((line, index) => {
    const [title, author, year, genre, pages, language] = line.split('|')
    const id = index + 1
    const copies = 1 + ((id * 7) % 4) // 1..4 экземпляра
    return {
      id,
      title,
      author,
      genre,
      language,
      year: Number(year),
      pages: Number(pages),
      rating: Math.round((3.5 + ((id * 37) % 15) / 10) * 10) / 10, // 3.5 .. 4.9
      isbn: `978-0-${String(100000 + id * 7919).slice(0, 6)}-${id % 10}`,
      shelf: `${genre.slice(0, 3).toUpperCase()}-${String(id).padStart(3, '0')}`,
      copies,
      available: copies, // уменьшится ниже, если книга выдана
      description: `${title} is a ${genre.toLowerCase()} book by ${author}, first published in ${year}. ` +
        `It has ${pages} pages and is available in ${language}.`,
    }
  })
}

const READERS = [
  ['Aruzhan Sapar', 'student'],
  ['Dias Nurlanov', 'standard'],
  ['Madina Akhmetova', 'premium'],
  ['Timur Bekov', 'student'],
  ['Alina Kim', 'standard'],
  ['Daniyar Seitov', 'premium'],
  ['Zarina Omarova', 'student'],
  ['Ivan Petrov', 'standard'],
  ['Sofia Lee', 'standard'],
  ['Nurlan Abenov', 'premium'],
  ['Aigerim Tulegen', 'student'],
  ['Erlan Zhakupov', 'standard'],
]

function daysAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
}

function buildReaders() {
  return READERS.map(([name, membership], index) => ({
    id: index + 1,
    name,
    email: name.toLowerCase().replace(' ', '.') + '@example.com',
    phone: `+7 701 ${String(1000000 + index * 123457).slice(0, 3)} ${String(10 + index).padStart(2, '0')} ${String(30 + index)}`,
    membership,
    joinedAt: daysAgo(400 - index * 25),
  }))
}

// Выдачи: [bookId, readerId, выдана N дней назад, вернули через M дней (null - ещё на руках)]
const LOANS = [
  [1, 1, 5, null],
  [16, 1, 20, null], // просрочена (срок 14 дней)
  [30, 2, 3, null],
  [39, 3, 10, null],
  [44, 3, 40, 12],
  [5, 4, 25, null], //  просрочена
  [8, 5, 2, null],
  [56, 6, 15, null],
  [97, 6, 60, 35], //   возвращена с опозданием -> был штраф
  [116, 8, 7, null],
  [20, 9, 30, 10],
  [81, 10, 1, null],
  [29, 11, 18, null], // просрочена
  [64, 12, 8, null],
  [2, 2, 50, 14],
  [102, 5, 45, 20],
]

function buildLoans(readers) {
  return LOANS.map(([bookId, readerId, issuedDaysAgo, returnedAfter], index) => {
    const reader = readers.find((r) => r.id === readerId)
    const loanDays = reader.membership === 'premium' ? 30 : 14
    const issued = Date.now() - issuedDaysAgo * 24 * 60 * 60 * 1000
    const due = issued + loanDays * 24 * 60 * 60 * 1000
    const returned = returnedAfter === null ? null : issued + returnedAfter * 24 * 60 * 60 * 1000
    const lateDays = returned ? Math.max(0, Math.ceil((returned - due) / (24 * 60 * 60 * 1000))) : 0
    return {
      id: index + 1,
      bookId,
      readerId,
      issuedAt: new Date(issued).toISOString(),
      dueAt: new Date(due).toISOString(),
      returnedAt: returned ? new Date(returned).toISOString() : null,
      fine: lateDays * 100,
      createdBy: 'system',
    }
  })
}

// Собираем всё вместе и уменьшаем available у книг, которые сейчас на руках
export function buildSeed() {
  const books = buildBooks()
  const readers = buildReaders()
  const loans = buildLoans(readers)
  for (const loan of loans) {
    if (!loan.returnedAt) {
      const book = books.find((b) => b.id === loan.bookId)
      book.available -= 1
    }
  }
  return { books, readers, loans }
}
