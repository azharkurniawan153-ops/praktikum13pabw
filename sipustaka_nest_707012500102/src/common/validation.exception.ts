import { UnprocessableEntityException } from '@nestjs/common';
import { ValidationError } from 'class-validator';
export class ValidationException extends UnprocessableEntityException {
 constructor(errors:ValidationError[]){ const mapped:any={}; const walk=(items:ValidationError[], parent='')=>items.forEach(e=>{const key=parent?`${parent}.${e.property}`:e.property;if(e.constraints)mapped[key]=Object.values(e.constraints);if(e.children?.length)walk(e.children,key);});walk(errors);super({message:'Data yang diberikan tidak valid.',errors:mapped}); }
}
