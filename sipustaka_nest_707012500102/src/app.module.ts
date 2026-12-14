import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { BooksModule } from './books/books.module';
import { LoansModule } from './loans/loans.module';
import { User } from './entities/user.entity'; import { Book } from './entities/book.entity'; import { Loan } from './entities/loan.entity';
@Module({ imports:[ConfigModule.forRoot({isGlobal:true}), TypeOrmModule.forRoot({type:'mysql',host:process.env.DB_HOST||'localhost',port:Number(process.env.DB_PORT||3306),username:process.env.DB_USERNAME||'root',password:process.env.DB_PASSWORD||'',database:process.env.DB_DATABASE||'sipustaka_nest',entities:[User,Book,Loan],synchronize:true,autoLoadEntities:true}),AuthModule,BooksModule,LoansModule] }) export class AppModule {}
