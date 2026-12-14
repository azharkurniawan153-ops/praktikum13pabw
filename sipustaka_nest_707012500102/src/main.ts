import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Catch, PayloadTooLargeException, ArgumentsHost, ExceptionFilter } from '@nestjs/common';
import { AppModule } from './app.module';
import { ValidationException } from './common/validation.exception';
@Catch(PayloadTooLargeException)
class UploadSizeExceptionFilter implements ExceptionFilter { catch(_exception:PayloadTooLargeException, host:ArgumentsHost) { const res=host.switchToHttp().getResponse(); res.status(422).json({message:'Data yang diberikan tidak valid.',errors:{cover:['Ukuran sampul maksimal 2 MB.']}}); } }
async function bootstrap() {
 const app = await NestFactory.create(AppModule);
 app.setGlobalPrefix('api');
 app.enableCors({ origin: 'http://localhost:5173', methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS', allowedHeaders: 'Content-Type,Authorization,Accept' });
 app.useGlobalFilters(new UploadSizeExceptionFilter());
 app.useGlobalPipes(new ValidationPipe({ whitelist:true, transform:true, transformOptions:{enableImplicitConversion:true}, exceptionFactory:(errors)=>new ValidationException(errors) }));
 await app.listen(process.env.PORT || 3000);
 console.log(`SiPustaka NestJS berjalan di http://localhost:${process.env.PORT || 3000}/api`);
}
bootstrap();
