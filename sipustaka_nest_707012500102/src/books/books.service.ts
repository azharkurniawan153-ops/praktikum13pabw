import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import * as fs from 'fs';
import { Book } from '../entities/book.entity';
import { Loan } from '../entities/loan.entity';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book) private readonly repo: Repository<Book>,
    @InjectRepository(Loan) private readonly loans: Repository<Loan>,
  ) {}

  async all() {
    const books = await this.repo
      .createQueryBuilder('b')
      .addSelect(['b.cover_path', 'b.cover_name'])
      .orderBy('b.created_at', 'DESC')
      .getMany();
    return books.map((b) => this.shape(b));
  }

  async one(id: number) {
    return this.shape(await this.get(id));
  }

  async cover(id: number) {
    const b = await this.get(id);
    if (!b.cover_path || !fs.existsSync(b.cover_path)) {
      throw new NotFoundException('Sampul tidak ditemukan');
    }
    return { path: b.cover_path, name: b.cover_name };
  }

  async create(data: any, file?: Express.Multer.File) {
    try {
      const b: Book = this.repo.create(this.clean(data));
      if (file) {
        b.cover_path = file.path;
        b.cover_name = file.originalname;
      }
      return this.shape(await this.repo.save(b));
    } catch (error) {
      await this.deleteFile(file?.path); // jangan tinggalkan file yatim
      throw error;
    }
  }

  async update(id: number, data: any, file?: Express.Multer.File) {
    try {
      const b = await this.get(id);
      const oldPath = b.cover_path;
      const removeCover = ['1', 'true', true].includes(data?.remove_cover);

      Object.assign(b, this.clean(data));

      if (file) {
        b.cover_path = file.path;
        b.cover_name = file.originalname;
      } else if (removeCover) {
        b.cover_path = null;
        b.cover_name = null;
      }

      const saved = await this.repo.save(b);

      // file lama dihapus hanya setelah database berhasil disimpan
      if (file || removeCover) await this.deleteFile(oldPath);

      return this.shape(saved);
    } catch (error) {
      await this.deleteFile(file?.path);
      throw error;
    }
  }

  async remove(id: number) {
    const b = await this.get(id);
    const count = await this.loans.count({ where: { book_id: id } });
    if (count) throw new ConflictException('Buku masih memiliki data peminjaman');

    const coverPath = b.cover_path;
    await this.repo.remove(b);
    await this.deleteFile(coverPath);
    return { message: 'Buku berhasil dihapus' };
  }

  private async get(id: number) {
    const b = await this.repo
      .createQueryBuilder('b')
      .addSelect(['b.cover_path', 'b.cover_name'])
      .where('b.id = :id', { id })
      .getOne();
    if (!b) throw new NotFoundException('Buku tidak ditemukan');
    return b;
  }

  // buang field yang tidak boleh diisi langsung oleh client
  private clean(data: any): DeepPartial<Book> {
    const { id, cover_path, cover_name, cover_url, remove_cover, ...fields } = data ?? {};
    return fields;
  }

  private shape(b: Book) {
    const { cover_path, cover_name, ...rest } = b;
    const baseUrl = process.env.APP_URL || `http://localhost:${process.env.PORT || 3000}`;
    return {
      ...rest,
      cover_url: cover_path ? `${baseUrl}/api/books/${b.id}/cover` : null,
    };
  }

  private async deleteFile(filePath?: string | null) {
    if (!filePath) return;
    await fs.promises.rm(filePath, { force: true }).catch(() => undefined);
  }
}