var tableRowNumber = '';
$(document).ready(function(){
    $('#addSampleTestTable').on('change', '.selectSampleTestInput', function(){
        tableRowNumber = $(this).attr('name');
        if($(this).val() != null && $(this).val() != '') {
            JSUTIL.startSpinner();
            var postUrl = JSUTIL.getUrl('/lb/services/service_testmethods?id=' + $(this).val());
            JSUTIL.callAJAXGet(postUrl, getSamplesTestMethodCallback, null);
        }
    });
    $('#addTestItemRowsBtn').on('click', function(){
        var innerHtml = '';
        var rowCount = $('#addSampleTestTable tr').length;
        innerHtml += `<tr class="newTestEntry"><td>
        <select class="select2 form-control selectSampleTestInput" name="${rowCount}">
        <option value="">--none--</option>`
        $.each(testList, function(i,val){
            innerHtml += '<option value="' + val.id +'">' + val.name + '</option>';
        });
        innerHtml += `</select></td>
        <td><select class="select2 form-control selectSampleTestMethodInput" name="${rowCount}">
        <option value="">--none--</option>
        </select></td>
        <td><input type="number" class="form-control sampleTestNumberOfReadings" name="${rowCount}"></td></tr>`
        $('#addSampleTestTable').append(innerHtml);
        $('.select2').select2();
    });
    $('#saveSampleTestBtn').on('click', function(){
        sampleTestMap[currentSampleRowIndex] = [];
        $('.newTestEntry').each(function(i, val){
            var testObj = {};
            testObj['testId'] = $(".selectSampleTestInput[name=" + i + "]").val();
            testObj['testMethodId'] = $(".selectSampleTestMethodInput[name=" + i + "]").val();
            if(testObj['testMethodId'] != ''){
                testObj['testMethodName'] = $(".selectSampleTestMethodInput[name=" + i + "] option:selected").text();
            }
            else{
                testObj['testMethodName'] = '';
            }
            testObj['numberOfReadings'] = $(".sampleTestNumberOfReadings[name=" + i + "]").val();
            sampleTestMap[currentSampleRowIndex].push(testObj);
            $('#selectSampleTestModal').modal('hide');
        });
    });
});
function getSamplesTestMethodCallback(response) {
    $(".selectSampleTestMethodInput[name=" + tableRowNumber + "]").empty();
    $(".selectSampleTestMethodInput[name=" + tableRowNumber + "]").append('<option value="">--none--</option>');
    var innerHtml = '';
    $.each(response, function(i, val) {
        innerHtml += '<option value="' + val.id + '">' + val.name + '</option>';
    });
    $(".selectSampleTestMethodInput[name=" + tableRowNumber + "]").append(innerHtml);
}
