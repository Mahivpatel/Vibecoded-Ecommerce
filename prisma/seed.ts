import { PrismaClient } from "@prisma/client";
import { faker } from "@faker-js/faker";
import crypto from "crypto";
const prisma = new PrismaClient();

const brands = [
  "Intel","AMD","NVIDIA","ASUS","MSI",
  "Corsair","Gigabyte","Samsung","Logitech",
  "Cooler Master","Seagate","Western Digital"
];

const categories = [
  { id: "cat_cpu", name: "CPU", slug: "cpu" },
  { id: "cat_gpu", name: "GPU", slug: "gpu" },
  { id: "cat_ram", name: "RAM", slug: "ram" },
  { id: "cat_motherboard", name: "Motherboard", slug: "motherboard" },
  { id: "cat_ssd", name: "SSD", slug: "ssd" },
  { id: "cat_hdd", name: "HDD", slug: "hdd" },
  { id: "cat_psu", name: "Power Supply", slug: "power-supply" },
  { id: "cat_case", name: "Cabinet", slug: "cabinet" },
  { id: "cat_monitor", name: "Monitor", slug: "monitor" },
  { id: "cat_keyboard", name: "Keyboard", slug: "keyboard" },
  { id: "cat_mouse", name: "Mouse", slug: "mouse" },
  { id: "cat_headset", name: "Headset", slug: "headset" }
];

const tags = [
  { id: "tag_gaming", name: "Gaming" },
  { id: "tag_rgb", name: "RGB" },
  { id: "tag_budget", name: "Budget" },
  { id: "tag_premium", name: "Premium" },
  { id: "tag_professional", name: "Professional" },
  { id: "tag_wireless", name: "Wireless" },
  { id: "tag_mechanical", name: "Mechanical" }
];

async function main() {

  console.log("Seeding categories...");

  let catIndex = 1;
  for (const category of categories) {
    await prisma.category.upsert({
      where: { id: category.id },
      update: {
        imageUrl: `https://picsum.photos/seed/category${catIndex}/600/400`
      },
      create: {
        id: category.id,
        name: category.name,
        slug: category.slug,
        imageUrl: `https://picsum.photos/seed/category${catIndex}/600/400`
      }
    });
    catIndex++;
  }

  console.log("Seeding tags...");

  for (const tag of tags) {
    await prisma.tag.upsert({
      where: { name: tag.name },
      update: {},
      create: tag
    })
  }

  console.log("Generating 1000 products...");

  for (let i = 1; i <= 1000; i++) {

    const category = faker.helpers.arrayElement(categories);
    const brand = faker.helpers.arrayElement(brands);

    const product = await prisma.product.create({
      data: {
        id: crypto.randomUUID(),
        name: `${brand} ${faker.commerce.productName()}`,
        slug: `product-${i}-${faker.string.alphanumeric(6)}`,
        description: faker.commerce.productDescription(),
        brand,
        price: faker.number.float({ min: 2000, max: 100000 }),
        compareAtPrice: faker.number.float({ min: 3000, max: 120000 }),
        stock: faker.number.int({ min: 0, max: 100 }),
        sku: `SKU-${faker.string.alphanumeric(8)}`,
        categoryId: category.id,
        isFeatured: faker.datatype.boolean(),
        updatedAt: new Date()
      }
});
    // product image
    await prisma.productImage.create({
      data: {
        id: crypto.randomUUID(),
        productId: product.id,
        url: `https://picsum.photos/seed/${i}/600/600`,
        altText: product.name,
        isPrimary: true
      }
    });

    // specs
    const specs = ["Memory","Clock Speed","Capacity","Interface","Chipset","Power"];

// shuffle specs so they are unique
    const selectedSpecs = faker.helpers.shuffle(specs).slice(0,3);

    for (const key of selectedSpecs) {
      await prisma.productSpec.create({
        data: {
          id: crypto.randomUUID(),
          productId: product.id,
          key,
          value: faker.helpers.arrayElement([
            "16GB",
            "32GB",
            "1TB",
            "PCIe 4.0",
            "3.6 GHz",
            "5.2 GHz",
            "650W"
          ])
        }
      });
    }

    // product tag
    const tag = faker.helpers.arrayElement(tags);

    await prisma.productTag.create({
      data: {
        productId: product.id,
        tagId: tag.id
      }
    }).catch(() => {})

    if (i % 100 === 0) {
      console.log(`Created ${i} products`);
    }
  }

  console.log("Seed completed");
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });