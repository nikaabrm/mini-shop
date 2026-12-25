import {
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
  Unique,
} from 'typeorm';
import { Product } from '../products/product.entity.js';
import { Order } from './order.entity.js';

@Entity('order_items')
@Unique('UQ_order_items_order_product', ['orderId', 'productId'])
@Check('CHK_order_items_quantity', '"quantity" > 0')
@Check('CHK_order_items_unit_price', '"unit_price_cents" >= 0')
export class OrderItem {
  @PrimaryGeneratedColumn('identity', { primaryKeyConstraintName: 'PK_order_items' })
  id: number;

  @Column('uuid', { name: 'order_id' })
  orderId: string;

  @Column('integer', { name: 'product_id' })
  productId: number;

  /** Name and price are copied at purchase time, so later product edits do not alter old orders. */
  @Column('varchar', { name: 'product_name', length: 200 })
  productName: string;

  @Column('integer', { name: 'unit_price_cents' })
  unitPriceCents: number;

  @Column('integer')
  quantity: number;

  @ManyToOne(() => Order, (order) => order.items, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id', foreignKeyConstraintName: 'FK_order_items_order' })
  order: Relation<Order>;

  @ManyToOne(() => Product, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'product_id', foreignKeyConstraintName: 'FK_order_items_product' })
  product: Relation<Product>;
}
