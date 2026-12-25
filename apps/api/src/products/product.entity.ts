import { Check, Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('products')
@Unique('UQ_products_slug', ['slug'])
@Check('CHK_products_price', '"price_cents" >= 0')
@Check('CHK_products_stock', '"stock" >= 0')
export class Product {
  @PrimaryGeneratedColumn('identity', { primaryKeyConstraintName: 'PK_products' })
  id: number;

  @Column('varchar', { length: 100 })
  slug: string;

  @Column('varchar', { length: 200 })
  name: string;

  @Column('text')
  description: string;

  @Column('integer', { name: 'price_cents' })
  priceCents: number;

  @Column('integer')
  stock: number;
}
