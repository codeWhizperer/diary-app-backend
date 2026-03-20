import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  Inject,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { eq } from 'drizzle-orm';
import * as bcrypt from 'bcrypt';
import { DrizzleAsyncProvider } from '../../drizzle/drizzle.provider';
import * as schema from '../../drizzle/schema';
import { users } from '../../drizzle/schema';
import { SignupDto } from '../dto/signup.dto';
import { LoginDto } from '../dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
      @Inject(DrizzleAsyncProvider)
      private db: NodePgDatabase<typeof schema>,
      private jwtService: JwtService,
  ) {}

  async signup(dto: SignupDto) {
      // Check if email already exists
      const existing = await this.db
          .select()
          .from(users)
          .where(eq(users.email, dto.email));

      if (existing.length > 0) {
          throw new ConflictException('Email already in use');
      }

      // Hash the password
      const hashedPassword = await bcrypt.hash(dto.password, 10);

      // Insert new user
      const [newUser] = await this.db
          .insert(users)
          .values({
              firstname: dto.firstname,
              lastname: dto.lastname,
              email: dto.email,
              password: hashedPassword,
          })
          .returning({
              id: users.id,
              firstname: users.firstname,
              lastname: users.lastname,
              email: users.email,
              created_on: users.created_on,
          });

      return {
          message: 'Signup successful',
          user: newUser,
      };
  }

  async login(dto: LoginDto) {
      // Find user by email
      const [user] = await this.db
          .select()
          .from(users)
          .where(eq(users.email, dto.email));

      if (!user) {
          throw new UnauthorizedException('Invalid credentials');
      }

      // Compare password
      const passwordMatch = await bcrypt.compare(dto.password, user.password);

      if (!passwordMatch) {
          throw new UnauthorizedException('Invalid credentials');
      }

      // Sign JWT token
      const token = this.jwtService.sign({
          sub: user.id,
          email: user.email,
      });

      return {
          message: 'Login successful',
          token,
      };
  }
}