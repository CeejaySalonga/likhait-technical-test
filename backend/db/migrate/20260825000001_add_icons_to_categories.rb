class AddIconsToCategories < ActiveRecord::Migration[7.2]
  ICONS = {
    "Food" => "🍔",
    "Transportation" => "🚗",
    "Entertainment" => "🎬",
    "Shopping" => "🛍️",
    "Bills" => "📄",
    "Healthcare" => "🏥",
    "Education" => "📚",
    "Travel" => "✈️",
    "Personal" => "👤",
    "Other" => "📦"
  }.freeze

  def up
    add_column :categories, :icon, :string, limit: 16, null: false, default: "📦" unless column_exists?(:categories, :icon)

    ICONS.each do |name, icon|
      execute "UPDATE categories SET icon = #{connection.quote(icon)} WHERE name = #{connection.quote(name)}"
    end
  end

  def down
    remove_column :categories, :icon if column_exists?(:categories, :icon)
  end
end
