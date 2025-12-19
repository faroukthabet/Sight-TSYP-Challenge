import { Exclude } from 'class-transformer';
import {
  OneToMany,
  AfterInsert,
  AfterRemove,
  AfterUpdate,
  Entity,
  Column,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  email: string;

  @Column()
  fullName: string;

  @Column({ default: false })
  @Exclude() // exclude password from responses
  isAdmin: boolean;

  @Column()
  @Exclude()
  password: string;

  @AfterInsert() // hooks executed after saving
  logInsert() {
    console.log('inserted user with id:', this.id);
  }

  @AfterUpdate() // hooks executed after updating
  logUpdate() {
    console.log('updated user with id:', this.id);
  }

  @AfterRemove() // hooks executed after removing
  logRemove() {
    console.log('removed user with id:', this.id);
  }
}
