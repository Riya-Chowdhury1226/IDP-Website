$f='c:\xampp\htdocs\sharmin_idp_january\idp\pages\find-courses.html'
$c=Get-Content $f -Encoding UTF8
$match = $c | Select-String '<div class="fc-categories-grid">' | Select -First 1
if (!$match) { Write-Host "Not found"; exit }
$s = $match.LineNumber

$newHtml = @'
            <div class="fc-categories-grid">
                <div class="fc-category-card" onclick="filterByCategory('Computer Science')">
                    <div class="fc-category-icon"><i class="fas fa-laptop-code" style="color:#6366f1;"></i></div>
                    <h4>Computer Science</h4>
                    <span>2,450+ courses</span>
                </div>
                <div class="fc-category-card" onclick="filterByCategory('Business')">
                    <div class="fc-category-icon"><i class="fas fa-chart-line" style="color:#f59e0b;"></i></div>
                    <h4>Business & MBA</h4>
                    <span>3,120+ courses</span>
                </div>
                <div class="fc-category-card" onclick="filterByCategory('Engineering')">
                    <div class="fc-category-icon"><i class="fas fa-cogs" style="color:#ef4444;"></i></div>
                    <h4>Engineering</h4>
                    <span>2,890+ courses</span>
                </div>
                <div class="fc-category-card" onclick="filterByCategory('Medicine')">
                    <div class="fc-category-icon"><i class="fas fa-user-md" style="color:#10b981;"></i></div>
                    <h4>Medicine & Health</h4>
                    <span>1,540+ courses</span>
                </div>
                <div class="fc-category-card" onclick="filterByCategory('Law')">
                    <div class="fc-category-icon"><i class="fas fa-balance-scale" style="color:#8b5cf6;"></i></div>
                    <h4>Law</h4>
                    <span>980+ courses</span>
                </div>
                <div class="fc-category-card" onclick="filterByCategory('Arts')">
                    <div class="fc-category-icon"><i class="fas fa-palette" style="color:#ec4899;"></i></div>
                    <h4>Arts & Design</h4>
                    <span>1,760+ courses</span>
                </div>
            </div>
'@

# We skip 32 lines: The original grid div (1) + 6 cards * 5 lines (30) + closing div? 
# Wait, checking original structure from step 569, it was 32 LOC (1019 to 1050).
$linesToSkip = 32

# Slice 0-based: 
# Start Index = $s - 1 (line number is 1-based)
# Before Block: $c[0 .. ($s-2)]
# After Block: $c[($s-1 + $linesToSkip) .. end]

$final = $c[0..($s-2)] + $newHtml + $c[($s+$linesToSkip-1)..($c.Count-1)]
$final | Set-Content $f -Encoding UTF8
Write-Host "Success"
