import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'tasks'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      //Llave foranea
      table.integer('user_id').unsigned().references('users.id').onDelete('CASCADE')
      table.string('title', 255).notNullable()
      table.text('description').nullable()
      table.boolean('is_completed').defaultTo(false)
      table.dateTime('due_date').nullable()
      
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}