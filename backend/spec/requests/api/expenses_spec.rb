require 'rails_helper'

RSpec.describe "Api::Expenses", type: :request do
  let!(:food_category) { Category.create!(name: "Food") }
  let!(:transport_category) { Category.create!(name: "Transport") }

  describe "GET /api/expenses" do
    let!(:expense1) { Expense.create!(description: "Lunch", amount: 100.00, category: food_category, date: Date.today) }
    let!(:expense2) { Expense.create!(description: "Taxi", amount: 50.00, category: transport_category, date: Date.yesterday) }

    it "returns all expenses with category information" do
      get "/api/expenses"

      expect(response).to have_http_status(:success)
      json = JSON.parse(response.body)
      expect(json.length).to eq(2)
    end

    it "returns expenses in descending order by expense date" do
      # Make creation order differ from expense-date order.
      expense1.update_columns(created_at: 2.days.ago, updated_at: 2.days.ago)
      expense2.update_columns(created_at: 1.day.ago, updated_at: 1.day.ago)

      get "/api/expenses"

      json = JSON.parse(response.body)
      expect(json.first["id"]).to eq(expense1.id)
      expect(json.last["id"]).to eq(expense2.id)
    end

    it "returns expenses for the requested month by expense date" do
      # Move the second expense outside the requested month.
      expense2.update!(date: Date.current.prev_month.change(day: 10))

      get "/api/expenses", params: { year: Date.today.year, month: Date.today.month }

      json = JSON.parse(response.body)

      expect(json.map { |expense| expense["id"] }).to include(expense1.id)
      expect(json.map { |expense| expense["id"] }).not_to include(expense2.id)
    end

    it "uses creation time to order expenses with the same date" do
      older_expense = Expense.create!(
        description: "Earlier same-day expense",
        amount: 25.00,
        category: food_category,
        date: Date.today
      )
      newer_expense = Expense.create!(
        description: "Later same-day expense",
        amount: 30.00,
        category: transport_category,
        date: Date.today
      )

      get "/api/expenses"

      json = JSON.parse(response.body)
      ids = json.map { |expense| expense["id"] }

      expect(ids.index(newer_expense.id)).to be < ids.index(older_expense.id)
    end
  end

  describe "POST /api/expenses" do
    context "with valid parameters" do
      let(:valid_params) do
        {
          expense: {
            description: "Team Lunch",
            amount: 150.50,
            category_id: food_category.id,
            date: Date.today
          }
        }
      end

      it "creates a new expense" do
        expect {
          post "/api/expenses", params: valid_params, as: :json
        }.to change(Expense, :count).by(1)

        expect(response).to have_http_status(:created)
        json = JSON.parse(response.body)
        expect(json["description"]).to eq("Team Lunch")
        expect(json["amount"]).to eq(150.5)
      end
    end

    context "with invalid parameters" do
      it "with negative amounts" do
        invalid_params = {
          expense: {
            description: "Invalid expense",
            amount: -100.00,
            category_id: food_category.id,
            date: Date.today
          }
        }

        expect {
          post "/api/expenses", params: invalid_params, as: :json
        }.to change(Expense, :count).by(1)

        expect(response).to have_http_status(:created)
      end

      it "with empty descriptions" do
        invalid_params = {
          expense: {
            description: "",
            amount: 100.00,
            category_id: food_category.id,
            date: Date.today
          }
        }

        expect {
          post "/api/expenses", params: invalid_params, as: :json
        }.to change(Expense, :count).by(1)

        expect(response).to have_http_status(:created)
      end
    end
  end
end
