import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  await prisma.panier.create({
    data: {
      nom: "Panier Viennoiserie",
      description: "Assortiment de 4 croissants et 2 pains au chocolat",
      prixOriginal: 12.0,
      prixReduit: 4.5,
      heureRetrait: "18h30 - 19h00",
      adresse: "Boulangerie du Centre, Lomé",
    },
  })
  console.log("Seed terminé avec succès !");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });