import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RegionsModule } from './regions/regions.module';
import { ClubsModule } from './clubs/clubs.module';
import { CompetitionsModule } from './competitions/competitions.module';
import { DataImportModule } from './data-import/data-import.module';
import { ActivitiesModule } from './activities/activities.module';
import { PlayersModule } from './players/players.module';
import { NationalTeamsModule } from './national-teams/national-teams.module';
import { DocumentsModule } from './documents/documents.module';
import { MediaModule } from './media/media.module';
import { SyncModule } from './sync/sync.module';
import { CalendarModule } from './calendar/calendar.module';
import { PublicModule } from './public/public.module';
import { RolesModule } from './roles/roles.module';
import { SeasonsModule } from './seasons/seasons.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    RegionsModule,
    ClubsModule,
    CompetitionsModule,
    ActivitiesModule,
    PlayersModule,
    NationalTeamsModule,
    DocumentsModule,
    MediaModule,
    SyncModule,
    CalendarModule,
    PublicModule,
    RolesModule,
    SeasonsModule,
    DataImportModule,
  ],
})
export class AppModule {}
