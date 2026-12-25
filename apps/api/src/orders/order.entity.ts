import { OrderStatus } from '@mini-shop/shared';
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { OrderItem } from './order-item.entity.js';

export const CHECKOUT_ID_CONSTRAINT = 'UQ_orders_checkout_id';

@Entity('orders')
@Unique(CHECKOUT_ID_CONSTRAINT, ['checkoutId'])
@Check('CHK_orders_total', '"total_cents" = "subtotal_cents" + "shipping_cents"')
export class Order {
  /** A UUID, because orders are readable without signing in and must not be guessable. */
  @PrimaryGeneratedColumn('uuid', { primaryKeyConstraintName: 'PK_orders' })
  id: string;

  /** Sent by the client once per checkout, so a retry cannot create a second order. */
  @Column('uuid', { name: 'checkout_id' })
  checkoutId: string;

  @Column('enum', { enum: OrderStatus, enumName: 'order_status', default: OrderStatus.Pending })
  status: OrderStatus;

  @Column('varchar', { name: 'customer_name', length: 200 })
  customerName: string;

  @Column('varchar', { name: 'customer_email', length: 320 })
  customerEmail: string;

  @Column('varchar', { name: 'shipping_address', length: 500 })
  shippingAddress: string;

  @Column('integer', { name: 'subtotal_cents' })
  subtotalCents: number;

  @Column('integer', { name: 'shipping_cents' })
  shippingCents: number;

  @Column('integer', { name: 'total_cents' })
  totalCents: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: ['insert'] })
  items: Relation<OrderItem[]>;
}
