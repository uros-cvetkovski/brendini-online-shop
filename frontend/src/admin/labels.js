// The admin panel is an internal tool, so it is in Serbian only.

export const STATUS_LABELS = {
  new: 'Nova',
  confirmed: 'Potvrđena',
  shipped: 'Poslata',
  delivered: 'Isporučena',
  cancelled: 'Otkazana',
}

const FIELD_ERRORS = {
  required: 'Obavezno polje.',
  tooLong: 'Predugačko.',
  slug: 'Samo mala slova, brojevi i crtice (npr. oxford-shirt).',
  taken: 'Već postoji.',
  price: 'Unesi ceo broj veći od 0.',
  type: 'Dozvoljeni su samo JPG, PNG i WebP.',
  size: 'Slika je veća od 5 MB.',
  cancelled: 'Otkazana porudžbina ne može da se vrati.',
  invalid: 'Neispravna vrednost.',
}

export function fieldError(code) {
  return FIELD_ERRORS[code] ?? FIELD_ERRORS.invalid
}

// Turns an ApiError into one readable sentence.
export function errorMessage(error) {
  if (!error) return ''
  if (error.status === 0) return 'Nema veze sa serverom. Proveri internet i pokušaj ponovo.'
  if (error.status === 401) {
    return error.data?.error === 'loginRequired'
      ? 'Sesija je istekla. Prijavi se ponovo.'
      : 'Prijava nije važeća (pogrešan ključ ili istekao token).'
  }
  if (error.status === 403) return 'Ovaj nalog nema admin dozvolu (manage:shop).'
  if (error.status === 503) return 'Admin API nije uključen (na serveru nije podešen Auth0 ni ADMIN_API_KEY).'
  if (error.status === 404) return 'Ne postoji (možda je obrisano u međuvremenu).'
  if (error.status === 400 && error.data?.fields) {
    return Object.values(error.data.fields).map(fieldError).join(' ')
  }
  return 'Greška na serveru. Pokušaj ponovo (ako se baza budila, posle 30 s radi).'
}

// "Oxford Shirt" -> "oxford-shirt"
export function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'dj')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}
