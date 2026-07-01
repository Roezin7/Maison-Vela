// Genera un hash bcrypt para tu contraseña de administrador.
// Uso:  node scripts/hash-password.js "mi-contraseña-segura"
import bcrypt from 'bcryptjs'

const pw = process.argv[2]
if (!pw) {
  console.error('Uso: node scripts/hash-password.js "tu-contraseña"')
  process.exit(1)
}
console.log(bcrypt.hashSync(pw, 10))
