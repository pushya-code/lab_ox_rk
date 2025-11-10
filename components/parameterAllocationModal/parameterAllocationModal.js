var tempAllocationData = {};

var selectedFilter = '';
$(document).ready(function(){
    $("#divisionFilter, #subDivisionFilter, #servicesFilter, #sampleFilter").closest('.form-group').hide();
    $("#allocationByFilter").change(function() {
        selectedFilter = $(this).val();
        $("#divisionFilter, #subDivisionFilter, #servicesFilter, #sampleFilter").closest('.form-group').hide();
        if (selectedFilter === "Division") {
            JSUTIL.callAJAXGet(JSUTIL.getUrl('/lb/services/division_data'), callbackAfterGetDivisions);
        } else if (selectedFilter === "Test") {
            JSUTIL.callAJAXGet(JSUTIL.getUrl('/lb/services/all'), callbackForGetTests);
        } else if (selectedFilter === "Sample") {
            $('#sampleFilter').empty();
            var innerHtml = '<option value="">--none--</option>';
            $.each(currentSampleList, function(i,val){
                innerHtml += `<option value="${val.sampleId}">${val.sampleId}</option>'`
            });
            $('#sampleFilter').append(innerHtml);
            $("#sampleFilter").closest('.form-group').show();
        }
    });
    
    $('#allocateSaveBtn').on('click', function() {
        var selectedAnalyst = $('#analystFilterSelection').val();
        var selectedFilter = $('#allocationByFilter').val();
        
        if (!selectedAnalyst || selectedAnalyst === '') {
            return;
        }
        
        if (!selectedFilter || selectedFilter === '') {
            return;
        }
        
        $.each(currentRequestItemList, function(i, val) {
            var shouldAllocate = false;
            
            if(selectedFilter === "Division"){
                var selectedDivision = $('#divisionFilter').val();
                var selectedSubDivision = $('#subDivisionFilter').val();
                
                if (selectedSubDivision && val.parameter && val.parameter.subDivision && 
                    selectedSubDivision.indexOf(val.parameter.subDivision) >= 0) {
                    shouldAllocate = true;
                } else if (!selectedSubDivision && selectedDivision && val.parameter && 
                        val.parameter.division && selectedDivision.indexOf(val.parameter.division) >= 0) {
                    shouldAllocate = true;
                }
            }
            else if(selectedFilter === "Test"){
                var selectedTest = $('#servicesFilter').val();
                if (selectedTest && val.service && val.service.name && 
                    selectedTest.indexOf(val.service.name) >= 0) {
                    shouldAllocate = true;
                }
            }
            else if(selectedFilter === "Sample"){
                var selectedSample = $('#sampleFilter').val();
                if (selectedSample && val.sampleId && selectedSample.indexOf(val.sampleId) >= 0) {
                    shouldAllocate = true;
                }
            }
            
            if (shouldAllocate) {
                if (!tempAllocationData[val.sampleId]) {
                    tempAllocationData[val.sampleId] = {};
                }
                tempAllocationData[val.sampleId][val.id] = selectedAnalyst;
                var $analystSelect = $('#requestLnItem_' + val.id + '_Analyst');
                if ($analystSelect.length > 0) {
                    var analystName = '--none--';
                    $.each(analystList, function(j, analyst) {
                        if (analyst && String(analyst.id) === String(selectedAnalyst)) {
                            analystName = analyst.name;
                            return false;
                        }
                    });
                    setAnalystSelect2Value('requestLnItem_' + val.id + '_Analyst', selectedAnalyst, analystName);
                }
            }
        });
        $.each(currentFieldData, function(i, val) {
            if (val && val.requestItems) {
                $.each(val.requestItems, function(j, val2) {
                    var shouldAllocate = false;                    
                    if(selectedFilter === "Test" && val2.service && val2.service.name){
                        var selectedTest = $('#servicesFilter').val();
                        if (selectedTest && selectedTest.indexOf(val2.service.name) >= 0) {
                            shouldAllocate = true;
                        }
                    }
                    else if(selectedFilter === "Sample"){
                        var selectedSample = $('#sampleFilter').val();
                        if (selectedSample && val2.sampleId && selectedSample.indexOf(val2.sampleId) >= 0) {
                            shouldAllocate = true;
                        }
                    }
                    
                    if (shouldAllocate) {
                        if (!tempAllocationData[val2.sampleId]) {
                            tempAllocationData[val2.sampleId] = {};
                        }
                        tempAllocationData[val2.sampleId][val2.id] = selectedAnalyst;
                        
                        var $analystSelect = $('#requestLnItem_' + val2.id + '_Analyst');
                        if ($analystSelect.length > 0) {
                            var analystName = '--none--';
                            $.each(analystList, function(k, analyst) {
                                if (analyst && String(analyst.id) === String(selectedAnalyst)) {
                                    analystName = analyst.name;
                                    return false;
                                }
                            });
                            setAnalystSelect2Value('requestLnItem_' + val2.id + '_Analyst', selectedAnalyst, analystName);
                        }
                    }
                });
            }
        });
        $('#allocationByFilter').val('').trigger('change');
        $('#servicesFilter').val('').trigger('change');
        $('#sampleFilter').val('').trigger('change');
        $('#analystFilterSelection').val('').trigger('change');
        $('#allocationModal').modal('hide');
    });
    $(document).on('change', '.analystUseSelect', function() {
    var elementId = $(this).attr('id');
    var matches = elementId.match(/requestLnItem_(\d+)_Analyst/);
    if (matches) {
        var itemId = matches[1];
        var selectedSampleId = $('#sampleSelectionForParameters').val();
        var selectedAnalyst = $(this).val();
        
        if (selectedSampleId && selectedSampleId !== '') {
            if (!tempAllocationData[selectedSampleId]) {
                tempAllocationData[selectedSampleId] = {};
            }
            
            if (selectedAnalyst && selectedAnalyst !== '') {
                tempAllocationData[selectedSampleId][itemId] = selectedAnalyst;
            } else {
                // Remove the entry if no analyst is selected
                if (tempAllocationData[selectedSampleId][itemId]) {
                    delete tempAllocationData[selectedSampleId][itemId];
                }
            }
        }
    }
});
   $('#closeAllocationModalBtn').on('click', function() {
    $("#allocationByFilter, #divisionFilter, #subDivisionFilter, #servicesFilter, #sampleFilter")
        .val(null).trigger('change');
    $('#analystFilterSelection').empty() .append($('<option>', {
            value: '',
            text: '--none--'
        })).val('').trigger('change'); 
    $("#divisionFilter, #subDivisionFilter, #servicesFilter, #sampleFilter").closest('.form-group').hide();
    $('#allocationModal').modal('hide');
});
});
function callbackAfterGetDivisions(response){
    $('#divisionFilter').empty();
    var innerHtml = '<option value="" selected>--none--</option>';
    $.each(response.division, function(i,val){
        innerHtml += '<option value="' + val.name + '">' + val.name + '</option>';
    })
    $('#divisionFilter').append(innerHtml);
    $('#subDivisionFilter').empty();
    var innerHtml2 = '<option value="" selected>--none--</option>';
    $.each(response.subDivision, function(i,val){
        innerHtml2 += '<option value="' + val.name + '">' + val.name + '</option>';
    })
    $('#subDivisionFilter').append(innerHtml2); 
    $("#divisionFilter, #subDivisionFilter").closest('.form-group').show();
}

function callbackForGetTests(response){
    $('#servicesFilter').empty();
    var innerHtml = '<option value="" selected>--none--</option>';
    $.each(response, function(i,val){
        innerHtml += '<option value="' + val.name + '">' + val.name + '</option>';
    })
    $('#servicesFilter').append(innerHtml);
    $("#servicesFilter").closest('.form-group').show();
}
function saveCurrentAnalystSelections() {
    var currentSampleId = $('#sampleSelectionForParameters').val();
    if (currentSampleId && currentSampleId !== '') {
        $('.analystUseSelect').each(function() {
            var elementId = $(this).attr('id');
            var matches = elementId.match(/requestLnItem_(\d+)_Analyst/);
            if (matches) {
                var itemId = matches[1];
                var selectedAnalyst = $(this).val();
                
                if (!tempAllocationData[currentSampleId]) {
                    tempAllocationData[currentSampleId] = {};
                }
                
                if (selectedAnalyst && selectedAnalyst !== '') {
                    tempAllocationData[currentSampleId][itemId] = selectedAnalyst;
                } else {
                    // Remove the entry if no analyst is selected
                    if (tempAllocationData[currentSampleId][itemId]) {
                        delete tempAllocationData[currentSampleId][itemId];
                    }
                }
            }
        });
    }
}

// Function to get analyst for a specific item
function getAnalystForItem(val, selectedSampleId) {
    var analystToSet = null;
    var analystNameToSet = '--none--';
    
    // Priority 1: Check tempAllocationData (user's manual selections)
    if (tempAllocationData[selectedSampleId] && tempAllocationData[selectedSampleId][val.id]) {
        analystToSet = tempAllocationData[selectedSampleId][val.id];
        $.each(analystList, function(j, analyst) {
            if (analyst && String(analyst.id) === String(analystToSet)) {
                analystNameToSet = analyst.name;
                return false;
            }
        });
    }
    // Priority 2: Check current item's analyst
    else if (val.analyst && val.analyst.id) {
        analystToSet = val.analyst.id;
        $.each(analystList, function(j, analyst) {
            if (analyst && String(val.analyst.id) === String(analyst.id)) {
                analystNameToSet = analyst.name;
                return false;
            }
        });
    }
    // Priority 3: Check parameter's default analyst
    else if (val.parameter && val.parameter.analyst && val.parameter.analyst.id) {
        analystToSet = val.parameter.analyst.id;
        $.each(analystList, function(j, analyst) {
            if (analyst && String(val.parameter.analyst.id) === String(analyst.id)) {
                analystNameToSet = val.parameter.analyst.name || analyst.name;
                return false;
            }
        });
    }
    
    return {
        id: analystToSet,
        name: analystNameToSet
    };
}

// Function to properly set Select2 value
function setAnalystSelect2Value(elementId, analystId, analystName) {
    var $element = $('#' + elementId);
    
    if ($element.length > 0) {
        // Set the value
        $element.val(analystId);
        
        // If it's a Select2 element, trigger change and update display
        if ($element.hasClass('select2-hidden-accessible')) {
            $element.trigger('change');
            
            // Additional fallback to ensure display is updated
            setTimeout(function() {
                var $selection = $element.parent().find('.select2-selection__rendered');
                if ($selection.length > 0) {
                    if (analystId && analystId !== '') {
                        $selection.text(analystName);
                        $selection.attr('title', analystName);
                    } else {
                        $selection.text('--none--');
                        $selection.attr('title', '--none--');
                    }
                }
            }, 50);
        }
    }
}
