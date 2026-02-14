import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import User from '#models/user'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class Task extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

   @column()
  declare user_id: number 

  @column()
  declare title: string 

  @column()
  declare description: string | null 

  @column()
  declare isCompleted: boolean 

  @column()
  declare dueDate: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  //Relación con el modelo User
  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>  

}