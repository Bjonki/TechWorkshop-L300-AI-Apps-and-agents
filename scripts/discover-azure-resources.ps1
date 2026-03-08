<#
.SYNOPSIS
    Azure Resource Discovery Script for Agentic Engineering Workbench Migration
    
.DESCRIPTION
    This script discovers existing Azure resources related to the TechWorkshop/Zava project
    to prepare for migration to "Agentic Engineering Workbench" naming convention.
    
    ⚠️  READ-ONLY: This script does NOT modify any Azure resources.
    
.NOTES
    Generated: March 6, 2026
    Platform: Agentic Engineering Workbench (AEW)
    
.EXAMPLE
    .\discover-azure-resources.ps1
    .\discover-azure-resources.ps1 -ResourceGroupName "my-rg" -Verbose
#>

param(
    # Optional: Specify resource group name directly (otherwise searches all)
    [string]$ResourceGroupName = "",
    
    # Optional: Filter by subscription ID
    [string]$SubscriptionId = ""
)

$ErrorActionPreference = "Continue"

Write-Host "`n" -NoNewline
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  AZURE RESOURCE DISCOVERY - Agentic Engineering Workbench Migration" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  Mode: READ-ONLY (no modifications)" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

#region ============== STEP 1: Verify Azure CLI and Login ==============
Write-Host "┌─────────────────────────────────────────────────────────────────────────────┐" -ForegroundColor Yellow
Write-Host "│  STEP 1: Verifying Azure CLI Installation and Login                        │" -ForegroundColor Yellow
Write-Host "└─────────────────────────────────────────────────────────────────────────────┘" -ForegroundColor Yellow

# Check if Azure CLI is installed
$azVersion = az --version 2>&1 | Select-Object -First 1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Azure CLI is not installed. Please install from: https://aka.ms/installazurecli" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Azure CLI installed: $azVersion" -ForegroundColor Green

# Check if logged in
$account = az account show 2>&1 | ConvertFrom-Json -ErrorAction SilentlyContinue
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  Not logged in. Running 'az login'..." -ForegroundColor Yellow
    az login
    $account = az account show | ConvertFrom-Json
}
Write-Host "✓ Logged in as: $($account.user.name)" -ForegroundColor Green
#endregion

#region ============== STEP 2: Show Current Subscription ==============
Write-Host "`n┌─────────────────────────────────────────────────────────────────────────────┐" -ForegroundColor Yellow
Write-Host "│  STEP 2: Current Azure Subscription                                        │" -ForegroundColor Yellow
Write-Host "└─────────────────────────────────────────────────────────────────────────────┘" -ForegroundColor Yellow

# Set subscription if specified
if ($SubscriptionId) {
    az account set --subscription $SubscriptionId
    $account = az account show | ConvertFrom-Json
}

Write-Host ""
Write-Host "  Subscription Name : " -NoNewline; Write-Host "$($account.name)" -ForegroundColor White
Write-Host "  Subscription ID   : " -NoNewline; Write-Host "$($account.id)" -ForegroundColor White
Write-Host "  Tenant ID         : " -NoNewline; Write-Host "$($account.tenantId)" -ForegroundColor White
Write-Host "  State             : " -NoNewline; Write-Host "$($account.state)" -ForegroundColor Green
Write-Host ""

# Save for later use
$SUBSCRIPTION_ID = $account.id
#endregion

#region ============== STEP 3: List Resource Groups ==============
Write-Host "┌─────────────────────────────────────────────────────────────────────────────┐" -ForegroundColor Yellow
Write-Host "│  STEP 3: Resource Groups (filtered for project relevance)                  │" -ForegroundColor Yellow
Write-Host "└─────────────────────────────────────────────────────────────────────────────┘" -ForegroundColor Yellow

# Search patterns that might match the project's resource groups
# Looking for: Tech Workshop, Zava, L300, AI, workshop, etc.
$searchPatterns = @(
    "workshop",
    "zava", 
    "l300",
    "tech",
    "ai-apps",
    "aew",
    "agentic"
)

Write-Host "`nSearching for resource groups matching project patterns..." -ForegroundColor Gray

if ($ResourceGroupName) {
    # User specified a resource group directly
    Write-Host "Using specified resource group: $ResourceGroupName" -ForegroundColor Cyan
    $resourceGroups = az group show --name $ResourceGroupName 2>&1 | ConvertFrom-Json -ErrorAction SilentlyContinue
    if ($resourceGroups) {
        $resourceGroups = @($resourceGroups)
    } else {
        Write-Host "❌ Resource group '$ResourceGroupName' not found" -ForegroundColor Red
        $resourceGroups = @()
    }
} else {
    # Search all resource groups
    $allGroups = az group list | ConvertFrom-Json
    
    # Filter by name patterns or tags
    $resourceGroups = $allGroups | Where-Object {
        $name = $_.name.ToLower()
        $matchesPattern = $false
        foreach ($pattern in $searchPatterns) {
            if ($name -like "*$pattern*") {
                $matchesPattern = $true
                break
            }
        }
        # Also check tags
        $tags = $_.tags
        if ($tags) {
            if ($tags.Project -like "*Workshop*" -or 
                $tags.Project -like "*AI*" -or 
                $tags.Environment -eq "Lab") {
                $matchesPattern = $true
            }
        }
        $matchesPattern
    }
}

Write-Host ""
if ($resourceGroups.Count -eq 0) {
    Write-Host "  No matching resource groups found." -ForegroundColor Yellow
    Write-Host "  Showing ALL resource groups instead:" -ForegroundColor Yellow
    Write-Host ""
    $resourceGroups = az group list | ConvertFrom-Json
}

# Display resource groups in a table format
Write-Host "  Found $($resourceGroups.Count) resource group(s):" -ForegroundColor Cyan
Write-Host ""
Write-Host "  ┌────────────────────────────────────────────┬──────────────┬────────────────────────────┐"
Write-Host "  │ Resource Group Name                        │ Location     │ Tags                       │"
Write-Host "  ├────────────────────────────────────────────┼──────────────┼────────────────────────────┤"

foreach ($rg in $resourceGroups) {
    $name = $rg.name.PadRight(42).Substring(0, 42)
    $location = $rg.location.PadRight(12).Substring(0, 12)
    
    # Extract relevant tags
    $tagStr = ""
    if ($rg.tags) {
        if ($rg.tags.Project) { $tagStr += "Project: $($rg.tags.Project) " }
        if ($rg.tags.Environment) { $tagStr += "Env: $($rg.tags.Environment)" }
    }
    $tagStr = $tagStr.PadRight(26).Substring(0, 26)
    
    Write-Host "  │ $name │ $location │ $tagStr │"
}
Write-Host "  └────────────────────────────────────────────┴──────────────┴────────────────────────────┘"
Write-Host ""

# Store matched RG names for later
$MATCHED_RG_NAMES = $resourceGroups | Select-Object -ExpandProperty name
#endregion

#region ============== STEP 4: List Cognitive Services / Azure OpenAI ==============
Write-Host "┌─────────────────────────────────────────────────────────────────────────────┐" -ForegroundColor Yellow
Write-Host "│  STEP 4: Cognitive Services / Azure OpenAI Accounts                        │" -ForegroundColor Yellow
Write-Host "└─────────────────────────────────────────────────────────────────────────────┘" -ForegroundColor Yellow

$allCognitiveAccounts = @()

foreach ($rgName in $MATCHED_RG_NAMES) {
    Write-Host "`n  Scanning resource group: $rgName" -ForegroundColor Gray
    
    # List all Cognitive Services accounts in this RG
    $cogAccounts = az cognitiveservices account list --resource-group $rgName 2>&1 | ConvertFrom-Json -ErrorAction SilentlyContinue
    
    if ($cogAccounts -and $cogAccounts.Count -gt 0) {
        foreach ($acc in $cogAccounts) {
            $allCognitiveAccounts += [PSCustomObject]@{
                Name            = $acc.name
                ResourceGroup   = $rgName
                Kind            = $acc.kind
                SKU             = $acc.sku.name
                Location        = $acc.location
                Endpoint        = $acc.properties.endpoint
                CustomDomain    = $acc.properties.customSubDomainName
            }
        }
    }
}

Write-Host ""
if ($allCognitiveAccounts.Count -eq 0) {
    Write-Host "  No Cognitive Services accounts found in matched resource groups." -ForegroundColor Yellow
    Write-Host "  Searching subscription-wide for OpenAI/AIServices resources..." -ForegroundColor Gray
    
    # Fallback: search entire subscription
    $subWideAccounts = az cognitiveservices account list --query "[?kind=='OpenAI' || kind=='AIServices']" 2>&1 | ConvertFrom-Json -ErrorAction SilentlyContinue
    
    if ($subWideAccounts) {
        foreach ($acc in $subWideAccounts) {
            # Extract RG from ID
            $rgFromId = ($acc.id -split "/")[4]
            $allCognitiveAccounts += [PSCustomObject]@{
                Name            = $acc.name
                ResourceGroup   = $rgFromId
                Kind            = $acc.kind
                SKU             = $acc.sku.name
                Location        = $acc.location
                Endpoint        = $acc.properties.endpoint
                CustomDomain    = $acc.properties.customSubDomainName
            }
        }
    }
}

Write-Host "  Found $($allCognitiveAccounts.Count) Cognitive Services account(s):" -ForegroundColor Cyan
Write-Host ""

foreach ($acc in $allCognitiveAccounts) {
    Write-Host "  ┌─────────────────────────────────────────────────────────────────────────┐" -ForegroundColor Magenta
    Write-Host "  │ $($acc.Name.PadRight(71)) │" -ForegroundColor Magenta
    Write-Host "  ├─────────────────────────────────────────────────────────────────────────┤" -ForegroundColor Magenta
    Write-Host "  │  Kind           : $($acc.Kind.PadRight(52)) │"
    Write-Host "  │  Resource Group : $($acc.ResourceGroup.PadRight(52)) │"
    Write-Host "  │  Location       : $($acc.Location.PadRight(52)) │"
    Write-Host "  │  SKU            : $($acc.SKU.PadRight(52)) │"
    
    # Truncate endpoint if too long
    $endpointDisplay = if ($acc.Endpoint.Length -gt 52) { $acc.Endpoint.Substring(0,49) + "..." } else { $acc.Endpoint.PadRight(52) }
    Write-Host "  │  Endpoint       : $endpointDisplay │"
    Write-Host "  └─────────────────────────────────────────────────────────────────────────┘" -ForegroundColor Magenta
    Write-Host ""
}

# Store for deployment discovery
$COGNITIVE_ACCOUNTS = $allCognitiveAccounts
#endregion

#region ============== STEP 5: List Model Deployments ==============
Write-Host "┌─────────────────────────────────────────────────────────────────────────────┐" -ForegroundColor Yellow
Write-Host "│  STEP 5: Azure OpenAI Model Deployments                                    │" -ForegroundColor Yellow
Write-Host "└─────────────────────────────────────────────────────────────────────────────┘" -ForegroundColor Yellow

$allDeployments = @()

foreach ($acc in $COGNITIVE_ACCOUNTS) {
    if ($acc.Kind -eq "OpenAI" -or $acc.Kind -eq "AIServices") {
        Write-Host "`n  Getting deployments for: $($acc.Name)" -ForegroundColor Gray
        
        $deployments = az cognitiveservices account deployment list `
            --name $acc.Name `
            --resource-group $acc.ResourceGroup `
            2>&1 | ConvertFrom-Json -ErrorAction SilentlyContinue
        
        if ($deployments -and $deployments.Count -gt 0) {
            foreach ($dep in $deployments) {
                $modelName = $dep.properties.model.name
                $modelVersion = $dep.properties.model.version
                $capacity = $dep.sku.capacity
                $skuName = $dep.sku.name
                
                $allDeployments += [PSCustomObject]@{
                    AccountName     = $acc.Name
                    ResourceGroup   = $acc.ResourceGroup
                    DeploymentName  = $dep.name
                    ModelName       = $modelName
                    ModelVersion    = $modelVersion
                    SKU             = $skuName
                    Capacity        = $capacity
                    Status          = $dep.properties.provisioningState
                }
            }
        }
    }
}

Write-Host ""
if ($allDeployments.Count -eq 0) {
    Write-Host "  No model deployments found." -ForegroundColor Yellow
} else {
    Write-Host "  Found $($allDeployments.Count) model deployment(s):" -ForegroundColor Cyan
    Write-Host ""
    
    # Group by account
    $groupedByAccount = $allDeployments | Group-Object -Property AccountName
    
    foreach ($group in $groupedByAccount) {
        Write-Host "  Account: $($group.Name)" -ForegroundColor Magenta
        Write-Host "  ┌──────────────────────────┬────────────────────────────┬─────────┬──────────┬──────────┐"
        Write-Host "  │ Deployment Name          │ Model                      │ Version │ Capacity │ Status   │"
        Write-Host "  ├──────────────────────────┼────────────────────────────┼─────────┼──────────┼──────────┤"
        
        foreach ($dep in $group.Group) {
            $depName = $dep.DeploymentName.PadRight(24).Substring(0, 24)
            $modelName = $dep.ModelName.PadRight(26).Substring(0, 26)
            $version = $dep.ModelVersion.PadRight(7).Substring(0, 7)
            $capacity = $dep.Capacity.ToString().PadRight(8)
            $status = $dep.Status.PadRight(8).Substring(0, 8)
            
            # Highlight known deployment names that need migration
            $highlight = $false
            if ($dep.DeploymentName -eq "gpt-5-mini" -or 
                $dep.DeploymentName -eq "Phi-4" -or
                $dep.DeploymentName -ne $dep.ModelName) {
                $highlight = $true
            }
            
            if ($highlight) {
                Write-Host "  │ " -NoNewline
                Write-Host "$depName" -NoNewline -ForegroundColor Yellow
                Write-Host " │ $modelName │ $version │ $capacity │ $status │"
            } else {
                Write-Host "  │ $depName │ $modelName │ $version │ $capacity │ $status │"
            }
        }
        Write-Host "  └──────────────────────────┴────────────────────────────┴─────────┴──────────┴──────────┘"
        Write-Host ""
    }
    
    Write-Host "  💡 " -NoNewline -ForegroundColor Yellow
    Write-Host "Yellow deployments may need renaming (deployment name ≠ model name)" -ForegroundColor Yellow
}
#endregion

#region ============== STEP 6: Additional Resources Summary ==============
Write-Host "`n┌─────────────────────────────────────────────────────────────────────────────┐" -ForegroundColor Yellow
Write-Host "│  STEP 6: Additional Resources Summary                                      │" -ForegroundColor Yellow
Write-Host "└─────────────────────────────────────────────────────────────────────────────┘" -ForegroundColor Yellow

foreach ($rgName in $MATCHED_RG_NAMES) {
    Write-Host "`n  Resource Group: $rgName" -ForegroundColor Cyan
    Write-Host "  ─────────────────────────────────────────────────────────────────" -ForegroundColor Gray
    
    # Get all resources in this RG
    $resources = az resource list --resource-group $rgName --query "[].{Name:name, Type:type, Location:location}" 2>&1 | ConvertFrom-Json -ErrorAction SilentlyContinue
    
    if ($resources) {
        # Group by type
        $byType = $resources | Group-Object -Property Type
        
        foreach ($typeGroup in $byType) {
            $typeName = $typeGroup.Name -replace "Microsoft\.", "" -replace "/", " > "
            Write-Host ""
            Write-Host "    📦 $typeName ($($typeGroup.Count))" -ForegroundColor White
            
            foreach ($res in $typeGroup.Group) {
                # Highlight resources with old naming patterns
                $needsRename = $false
                if ($res.Name -like "*zava*" -or 
                    $res.Name -like "*cosu*" -or 
                    $res.Name -like "*techworkshop*") {
                    $needsRename = $true
                }
                
                if ($needsRename) {
                    Write-Host "       ⚠️  $($res.Name)" -ForegroundColor Yellow
                } else {
                    Write-Host "       • $($res.Name)" -ForegroundColor Gray
                }
            }
        }
    } else {
        Write-Host "    (no resources found)" -ForegroundColor Gray
    }
}
#endregion

#region ============== STEP 7: Generate Summary Report ==============
Write-Host "`n"
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  DISCOVERY SUMMARY" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan

Write-Host ""
Write-Host "  Subscription        : $($account.name)" -ForegroundColor White
Write-Host "  Resource Groups     : $($MATCHED_RG_NAMES.Count) found" -ForegroundColor White
Write-Host "  Cognitive Services  : $($COGNITIVE_ACCOUNTS.Count) account(s)" -ForegroundColor White
Write-Host "  Model Deployments   : $($allDeployments.Count) deployment(s)" -ForegroundColor White

# List deployments that need attention
$deploymentsNeedingWork = $allDeployments | Where-Object { 
    $_.DeploymentName -eq "gpt-5-mini" -or 
    $_.DeploymentName -eq "Phi-4" -or
    $_.DeploymentName -ne $_.ModelName 
}

if ($deploymentsNeedingWork.Count -gt 0) {
    Write-Host ""
    Write-Host "  ⚠️  Deployments requiring migration:" -ForegroundColor Yellow
    foreach ($dep in $deploymentsNeedingWork) {
        Write-Host "     - $($dep.DeploymentName) → $($dep.ModelName.ToLower())" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  NEXT STEPS" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "  1. Review AZURE-MIGRATION-PLAN.md for detailed migration steps" -ForegroundColor White
Write-Host "  2. Update .env file with current endpoint values" -ForegroundColor White
Write-Host "  3. Back up Cosmos DB data before any container renames" -ForegroundColor White
Write-Host "  4. Create new deployments BEFORE deleting old ones" -ForegroundColor White
Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
#endregion

#region ============== Export to JSON (Optional) ==============
$exportPath = Join-Path $PSScriptRoot "azure-discovery-results.json"

$exportData = @{
    Timestamp           = (Get-Date -Format "yyyy-MM-dd HH:mm:ss")
    Subscription        = @{
        Name = $account.name
        Id   = $account.id
    }
    ResourceGroups      = $MATCHED_RG_NAMES
    CognitiveAccounts   = $COGNITIVE_ACCOUNTS
    ModelDeployments    = $allDeployments
}

$exportData | ConvertTo-Json -Depth 5 | Out-File -FilePath $exportPath -Encoding UTF8

Write-Host "📄 Results exported to: $exportPath" -ForegroundColor Green
Write-Host ""
#endregion
