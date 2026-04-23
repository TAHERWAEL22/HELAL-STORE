# Bulk Upload Template for Helal Store

## Excel/CSV Format

Create an Excel or CSV file with the following columns:

| Column Name | Type | Required | Description | Example |
|------------|------|----------|-------------|---------|
| name | Text | Yes | Product name | "Cotton T-Shirt" |
| price | Number | Yes | Product price | 29.99 |
| category | Text | No | Product category | "T-Shirts" |
| initial_stock | Number | No | Starting quantity | 100 |
| description | Text | No | Product description | "Comfortable cotton t-shirt" |
| image_url | Text | No | Image URL | "https://example.com/image.jpg" |

## Alternative Column Names (Case-Insensitive)

The system accepts these alternative column names:
- **name**: Name, product_name, Product Name
- **price**: Price
- **category**: Category
- **initial_stock**: Initial Stock, stock, Stock
- **description**: Description
- **image_url**: Image URL, image

## Sample Data

```csv
name,price,category,initial_stock,description,image_url
Cotton T-Shirt,29.99,T-Shirts,100,Comfortable cotton t-shirt,
Denim Jeans,59.99,Jeans,50,Classic blue denim jeans,
Leather Jacket,199.99,Jackets,20,Premium leather jacket,
Summer Dress,79.99,Dresses,30,Floral summer dress,
Running Shoes,89.99,Shoes,40,Lightweight running shoes,
```

## Excel Template Structure

1. Create a new Excel file
2. Add headers in the first row: `name`, `price`, `category`, `initial_stock`, `description`, `image_url`
3. Fill in your product data starting from row 2
4. Save as `.xlsx` or `.csv`

## Upload Instructions

1. Go to Admin Dashboard
2. Click "Bulk Upload (Excel/CSV)" button
3. Select your prepared file
4. Wait for processing
5. Check the status message for results

## Validation Rules

- **Duplicate Check**: Products with existing names will be skipped
- **Price Validation**: Price must be greater than 0
- **Name Required**: Every product must have a name
- **Auto-Fill**: Missing categories default to "Uncategorized"
- **Stock Default**: Missing stock defaults to 0

## Error Handling

If errors occur during upload:
- The system will show which rows failed
- Valid products will still be uploaded
- Review error messages and fix the problematic rows
- Re-upload the corrected file

## Tips

- Keep product names unique to avoid duplicates
- Use consistent category names for better organization
- Leave image_url empty if you'll upload images later
- Test with a small file (5-10 products) first
- Ensure numbers don't have currency symbols or commas

## Example Excel File

Download or create a file with this structure:

| name | price | category | initial_stock | description | image_url |
|------|-------|----------|---------------|-------------|-----------|
| Cotton T-Shirt | 29.99 | T-Shirts | 100 | Comfortable cotton t-shirt | |
| Denim Jeans | 59.99 | Jeans | 50 | Classic blue denim jeans | |
| Leather Jacket | 199.99 | Jackets | 20 | Premium leather jacket | |
